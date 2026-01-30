"use client";

import Sidebar from "@/components/Sidebar";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useSession } from "next-auth/react";
import { 
  Send, Hash, Search, Loader2, MessageSquare 
} from "lucide-react";

export default function ChatPage() {
  const { data: session } = useSession();
  
  // Data State
  const [contacts, setContacts] = useState({ groups: [], users: [] });
  const [messages, setMessages] = useState([]);
  
  // UI State
  const [activeChat, setActiveChat] = useState<any>(null); 
  const [inputText, setInputText] = useState("");
  const [loadingContacts, setLoadingContacts] = useState(true);
  
  // SEARCH STATE
  const [searchQuery, setSearchQuery] = useState("");

  // Refs
  const scrollRef = useRef<HTMLDivElement>(null);

  // 1. Load Contacts
  useEffect(() => {
    const fetchContacts = async () => {
      try {
        const res = await axios.get("/api/chat/contacts");
        setContacts(res.data);
        if (res.data.groups.length > 0) {
          setActiveChat({ type: 'group', id: res.data.groups[0].id, name: res.data.groups[0].name });
        }
      } catch (error) {
        console.error("Failed to load contacts");
      } finally {
        setLoadingContacts(false);
      }
    };
    fetchContacts();
  }, []);

  // 2. Poll Messages
  useEffect(() => {
    if (!activeChat) return;

    const fetchMessages = async () => {
      try {
        const query = activeChat.type === 'group' 
          ? `?groupId=${activeChat.id}` 
          : `?userId=${activeChat.id}`;
        
        const res = await axios.get(`/api/chat${query}`);
        setMessages(res.data);
      } catch (error) {
        console.error("Error fetching messages");
      }
    };

    fetchMessages(); 
    const interval = setInterval(fetchMessages, 3000); 

    return () => clearInterval(interval);
  }, [activeChat]);

  // 3. Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // 4. Send Message
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeChat) return;

    const payload = {
      content: inputText,
      groupId: activeChat.type === 'group' ? activeChat.id : undefined,
      receiverId: activeChat.type === 'user' ? activeChat.id : undefined,
    };

    try {
      const tempMsg = {
        id: "temp-" + Date.now(),
        content: inputText,
        senderId: session?.user?.id,
        sender: { name: session?.user?.name },
        createdAt: new Date().toISOString()
      };
      setMessages((prev: any) => [...prev, tempMsg]);
      setInputText("");

      await axios.post("/api/chat", payload);
    } catch (error) {
      alert("Failed to send");
    }
  };

  // --- SEARCH FILTER LOGIC ---
  const filteredGroups = contacts.groups.filter((g: any) => 
    g.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const filteredUsers = contacts.users.filter((u: any) => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar />
      
      <main className="ml-64 flex w-full h-full">
        
        {/* LEFT: Contact List */}
        <div className="w-80 bg-white border-r border-slate-200 flex flex-col h-full">
          <div className="p-4 border-b border-slate-100">
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">Messages</h2>
            <div className="mt-4 relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input 
                placeholder="Search people or groups..." 
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-900"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-6">
            {loadingContacts ? (
               <div className="flex justify-center py-10"><Loader2 className="animate-spin text-slate-300"/></div>
            ) : (
              <>
                {/* GROUPS */}
                {filteredGroups.length > 0 && (
                  <div>
                    <h3 className="px-3 text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Groups</h3>
                    <div className="space-y-1">
                      {filteredGroups.map((g: any) => (
                        <button
                          key={g.id}
                          onClick={() => setActiveChat({ type: 'group', id: g.id, name: g.name })}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                            activeChat?.id === g.id && activeChat?.type === 'group'
                              ? "bg-blue-50 text-blue-700" 
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <Hash className="w-4 h-4 text-slate-400" />
                          {g.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* DIRECT MESSAGES */}
                {filteredUsers.length > 0 && (
                  <div>
                    <h3 className="px-3 text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Direct Messages</h3>
                    <div className="space-y-1">
                      {filteredUsers.map((u: any) => (
                        <button
                          key={u.id}
                          onClick={() => setActiveChat({ type: 'user', id: u.id, name: u.name })}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                            activeChat?.id === u.id && activeChat?.type === 'user'
                              ? "bg-blue-50 text-blue-700" 
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <div className="relative">
                            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                              {u.name[0]}
                            </div>
                            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></div>
                          </div>
                          <div className="text-left">
                            <p className="truncate w-40">{u.name}</p>
                            <p className="text-[10px] text-slate-400">{u.role}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {filteredGroups.length === 0 && filteredUsers.length === 0 && (
                  <div className="text-center text-slate-400 text-sm mt-10">No contacts found</div>
                )}
              </>
            )}
          </div>
        </div>

        {/* RIGHT: Chat Area */}
        <div className="flex-1 flex flex-col bg-slate-50/50 relative">
          {/* Header */}
          <div className="h-16 bg-white border-b border-slate-200 flex items-center px-6 justify-between shrink-0">
            <div className="flex items-center gap-3">
              {activeChat?.type === 'group' ? (
                <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Hash className="w-5 h-5" /></div>
              ) : (
                <div className="w-9 h-9 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold">
                  {activeChat?.name?.[0]}
                </div>
              )}
              <div>
                <h3 className="font-bold text-slate-800">{activeChat?.name || "Select a chat"}</h3>
                <p className="text-xs text-slate-500">
                  {activeChat?.type === 'group' ? 'Team Channel' : 'Direct Message'}
                </p>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4" ref={scrollRef}>
             {messages.length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center text-slate-400">
                 <MessageSquare className="w-12 h-12 mb-2 opacity-50" />
                 <p>No messages yet. Start the conversation!</p>
               </div>
             ) : (
               messages.map((m: any) => {
                 const isMe = m.senderId === session?.user?.id;
                 return (
                   <div key={m.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                     {!isMe && (
                       <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 mr-2 mt-1">
                         {m.sender.name[0]}
                       </div>
                     )}
                     <div className={`max-w-md px-4 py-3 rounded-2xl text-sm shadow-sm ${
                       isMe 
                         ? "bg-blue-600 text-white rounded-br-none" 
                         : "bg-white border border-slate-200 text-slate-900 rounded-bl-none"
                     }`}>
                       {!isMe && <p className="text-[10px] text-slate-500 mb-1 font-bold">{m.sender.name}</p>}
                       <p className="leading-relaxed">{m.content}</p>
                       <p className={`text-[10px] mt-1 text-right ${isMe ? "text-blue-200" : "text-slate-400"}`}>
                         {new Date(m.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                       </p>
                     </div>
                   </div>
                 );
               })
             )}
          </div>

          {/* Input */}
          <div className="p-4 bg-white border-t border-slate-200">
             <form onSubmit={handleSend} className="flex gap-2">
               <input 
                 value={inputText}
                 onChange={(e) => setInputText(e.target.value)}
                 className="flex-1 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                 placeholder={`Message ${activeChat?.name || "..."}`}
                 disabled={!activeChat}
               />
               <button 
                 disabled={!activeChat || !inputText.trim()}
                 className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
               >
                 <Send className="w-5 h-5" />
               </button>
             </form>
          </div>
        </div>
      </main>
    </div>
  );
}