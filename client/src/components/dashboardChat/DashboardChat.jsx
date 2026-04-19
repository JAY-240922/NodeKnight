import React, { useState, useEffect, useRef } from "react";
import "./DashboardChat.scss";

// --- Mock Data ---
const initialConversations = [
  {
    id: 'c1',
    user: { name: 'Tyler Nix', avatar: 'https://i.pravatar.cc/150?u=tyler', isOnline: true },
    lastMessage: 'Looking forward to working together.',
    time: '3:30 pm',
    messages: [
      { id: 'm1', text: 'Hi Tyler, I reviewed the requirements.', senderId: 'me' },
      { id: 'm2', text: 'Do we need a specific framework?', senderId: 'me' },
      { id: 'm3', text: 'Let\'s stick to React and Node.', senderId: 'me' },
      { id: 'm4', text: 'Sounds good to me', senderId: 'client' },
      { id: 'm13', text: 'Looking forward to working together.', senderId: 'client' }
    ]
  },
  {
    id: 'c2',
    user: { name: 'Michael Dam', avatar: 'https://i.pravatar.cc/150?u=michael', isOnline: true },
    lastMessage: 'How are you doing?', time: '1:00 pm',
    messages: [{ id: '1', text: 'How are you doing?', senderId: 'client' }]
  },
  {
    id: 'c3',
    user: { name: 'Charly Race', avatar: 'https://i.pravatar.cc/150?u=charly', isOnline: false },
    lastMessage: 'Long time no see!!', time: '12:00 am',
    messages: [{ id: '1', text: 'Long time no see!!', senderId: 'client' }]
  }
];

// --- Icons ---
const SearchIcon = () => <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>;
const ShieldIcon = () => <svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const LayoutIcon = () => <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg>;
const SendIcon = () => <svg viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>;
const PaperclipIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>;
const MoreVerticalIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>;


const ChatList = ({ activeChat, onSelectChat, conversations }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredConversations = conversations.filter(chat => 
    chat.user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="chat-list">
      <div className="chat-list-header">
        <h2>Escraze chat</h2>
      </div>
      <div className="search-container">
        <div className="search-bar">
          <SearchIcon />
          <input 
            type="text" 
            placeholder="Search" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>
      <div className="conversations-list">
        {filteredConversations.map(chat => (
          <div key={chat.id} className={`conversation-item ${activeChat?.id === chat.id ? 'active' : ''}`} onClick={() => onSelectChat(chat)}>
            <div className="conversation-avatar">
              <img src={chat.user.avatar} alt="avatar" />
              {chat.user.isOnline && <div className="online-indicator"></div>}
            </div>
            <div className="conversation-info">
              <div className="conversation-header">
                <span className="conversation-name">{chat.user.name}</span>
                <span className="conversation-time">{chat.time}</span>
              </div>
              <div className="conversation-last-msg">{chat.lastMessage}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ChatWidget = ({ activeChat, onUpdateChat }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [warning, setWarning] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [isRestricted, setIsRestricted] = useState(false);
  const endRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (activeChat) {
      setMessages(activeChat.messages);
      const restrictions = JSON.parse(localStorage.getItem('chatRestrictions') || '{}');
      const expiry = restrictions[activeChat.id];
      if (expiry && Date.now() < expiry) {
        setIsRestricted(true);
      } else {
        setIsRestricted(false);
      }
    }
  }, [activeChat]);

  useEffect(() => {
    endRef.current?.scrollIntoView();
  }, [messages]);

  const handleSend = () => {
    if (isRestricted) return;
    if (!input.trim() && !selectedFile) return;

    // Security check: Prevent sharing personal info
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const phoneRegex = /\d{6,}/;
    const socialRegex = /\b(instagram|insta\s*gram|insta|ig|facebook|fb|gmail|whatsapp|snapchat|telegram|linkedin|linkdin|skype|twitter)\b/i;
    
    if (emailRegex.test(input) || phoneRegex.test(input) || socialRegex.test(input)) {
      const violations = JSON.parse(localStorage.getItem('violationCounts') || '{}');
      const count = (violations[activeChat.id] || 0) + 1;
      violations[activeChat.id] = count;
      localStorage.setItem('violationCounts', JSON.stringify(violations));

      if (count === 4) {
        setWarning("do not try to send your personal information one more time or u will be restricted from the chat for 2 hours .");
      } else if (count >= 5) {
        const restrictions = JSON.parse(localStorage.getItem('chatRestrictions') || '{}');
        restrictions[activeChat.id] = Date.now() + 2 * 60 * 60 * 1000; 
        localStorage.setItem('chatRestrictions', JSON.stringify(restrictions));
        setIsRestricted(true);
        setWarning("You have been restricted from sending messages in this chat for 2 hours.");
      } else {
        setWarning("do not share any personal information");
      }
      return;
    }

    let updatedMessages = [...messages];

    if (selectedFile) {
      updatedMessages.push({ 
        id: Date.now().toString(), 
        text: `Shared file: ${selectedFile.name}`, 
        isFile: true,
        senderId: 'me' 
      });
      setSelectedFile(null);
    } else if (editingMessageId) {
      updatedMessages = messages.map(m => m.id === editingMessageId ? { ...m, text: input } : m);
      setEditingMessageId(null);
    } else {
      updatedMessages.push({ id: Date.now().toString(), text: input, senderId: 'me' });
    }
    
    setMessages(updatedMessages);
    setInput('');

    // Update parent conversation logic
    if (onUpdateChat) {
       onUpdateChat({ ...activeChat, messages: updatedMessages, lastMessage: input || 'Shared file' });
    }
  };

  const handleEdit = (msg) => {
    setEditingMessageId(msg.id);
    setInput(msg.text);
    setActiveMenuId(null);
  };

  const handleDelete = (id) => {
    const updatedMessages = messages.filter(m => m.id !== id);
    setMessages(updatedMessages);
    setActiveMenuId(null);
    if (onUpdateChat) {
      onUpdateChat({ ...activeChat, messages: updatedMessages });
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setActiveMenuId(null);
    alert("Message copied to clipboard!");
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSend();
  };

  if (!activeChat) return <div className="chat-widget" style={{justifyContent: 'center', alignItems: 'center'}}>Select a chat</div>;

  return (
    <div className="chat-widget" style={{ position: 'relative' }}>
      {warning && (
        <div className="warning-modal-overlay">
          <div className="warning-modal">
            <p>{warning}</p>
            <button onClick={() => setWarning(null)}>OK</button>
          </div>
        </div>
      )}
      <div className="chat-header">
        <div className="header-left">
          <div className="shield-icon-wrapper"><ShieldIcon /></div>
          <h3>{activeChat.user.name}</h3>
        </div>
        <div className="header-right"><LayoutIcon /></div>
      </div>
      <div className="chat-area">
        {messages.map(msg => {
          const isMe = msg.senderId === 'me';
          
          if (!isMe) {
            return (
              <div key={msg.id} className="dash-chat-msg received">
                {msg.text}
              </div>
            );
          }

          return (
            <div key={msg.id} className="dash-chat-wrapper">
              <div style={{ position: 'relative' }}>
                <button className="dash-actions-btn" onClick={() => setActiveMenuId(activeMenuId === msg.id ? null : msg.id)}>
                  <MoreVerticalIcon style={{ width: '20px' }} />
                </button>
                {activeMenuId === msg.id && (
                  <div className="dash-chat-menu">
                    <button onClick={() => handleEdit(msg)}>Edit</button>
                    <button onClick={() => handleCopy(msg.text)}>Copy</button>
                    <button className="delete-text" onClick={() => handleDelete(msg.id)}>Delete</button>
                  </div>
                )}
              </div>
              
              <div className={`dash-chat-msg sent ${msg.isFile ? 'file-message' : ''}`}>
                {msg.isFile ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <PaperclipIcon style={{ width: '16px' }} /> 
                    <span style={{ textDecoration: 'underline', cursor: 'pointer' }}>{msg.text}</span>
                  </div>
                ) : (
                  msg.text
                )}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      <div className="chat-input-area" style={{ position: 'relative' }}>
        {isRestricted ? (
          <div style={{ padding: '16px', textAlign: 'center', color: '#DC2626', background: '#FEE2E2', borderRadius: '8px', flex: 1, fontWeight: '500' }}>
            You are restricted from sending messages in this chat for 2 hours.
          </div>
        ) : (
          <>
            {selectedFile && (
              <div style={{ position: 'absolute', top: '-30px', left: '16px', fontSize: '12px', background: '#D2BEB3', color: '#fff', padding: '4px 10px', borderRadius: '12px' }}>
                Attached: {selectedFile.name} <span style={{ cursor: 'pointer', marginLeft: '6px' }} onClick={() => setSelectedFile(null)}>×</span>
              </div>
            )}
            
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              accept=".zip,.rar,.7z,.pdf,.docx"
              onChange={handleFileChange}
            />
            
            <button className="icon-btn" style={{ marginRight: '12px', padding: '0', background: 'none', border: 'none', cursor: 'pointer', color: '#A3A3A3' }} onClick={() => fileInputRef.current?.click()}>
              <PaperclipIcon style={{ width: '22px', height: '22px' }} />
            </button>

            <input 
              type="text" 
              placeholder="Type a message..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button className="send-btn-circle" onClick={handleSend}><SendIcon /></button>
          </>
        )}
      </div>
    </div>
  );
};


const DashboardChat = ({ targetUser }) => {
  const [conversations, setConversations] = useState(initialConversations);
  const [activeChat, setActiveChat] = useState(null);

  useEffect(() => {
    if (targetUser) {
      const username = targetUser.user?.username || targetUser.username;
      
      const existing = conversations.find(c => c.user.name === username);
      if (existing) {
        setActiveChat(existing);
      } else {
        const newChat = {
          id: `new_${Date.now()}`,
          user: { name: username, avatar: `https://i.pravatar.cc/150?u=${username}`, isOnline: true },
          lastMessage: 'Start a conversation...',
          time: 'Just now',
          messages: []
        };
        setConversations([newChat, ...conversations]);
        setActiveChat(newChat);
      }
    } else if (conversations.length > 0) {
      setActiveChat(conversations[0]);
    }
  }, [targetUser]);

  const handleUpdateChat = (updatedChat) => {
    setConversations(conversations.map(c => c.id === updatedChat.id ? updatedChat : c));
    setActiveChat(updatedChat);
  };

  return (
    <div className="dashboard-messenger-container">
      <ChatList activeChat={activeChat} onSelectChat={setActiveChat} conversations={conversations} />
      <ChatWidget activeChat={activeChat} onUpdateChat={handleUpdateChat} />
    </div>
  );
};

export default DashboardChat;
