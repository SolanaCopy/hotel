import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import { useAccount, useConnect } from 'wagmi';
import { injected } from 'wagmi/connectors';
import { 
  VipIcon, 
  CreditsIcon, 
  DucketIcon, 
  DiamondIcon,
  HcIcon,
  RoomFullIcon,
  RoomEmptyIcon,
  RoomFellIcon,
  HotelOnlineIcon
} from 'habbo-assets';

const CATALOGUS = {
  meubis: [
    { id: 'bottle', name: 'Spin the Bottle', price: 50, yield: 2, icon: '/bottle_icon.png', category: 'Games', description: 'Draai de fles!' },
    { id: 'nft_mocchamaster', name: 'Mochamaster', price: 2500, yield: 150, icon: '☕', category: 'NFT', description: 'Wake up and smell it!' },
  ]
};

const ROOMS = [
  { id: 'lobby', name: 'Welcome Lounge', owner: 'Manager', users: 15, icon: '🏢', description: 'De plek waar iedereen begint.' },
  { id: 'pool', name: 'Crypto Pool', owner: 'USDT', users: 8, icon: '🏊', description: 'Ontspan en verdien bij het zwembad.' },
  { id: 'trade', name: 'Trade City', owner: 'Broker', users: 24, icon: '🤝', description: 'Ruil je zeldzame meubels hier.' },
  { id: 'vip', name: 'The Golden Club', owner: 'VIP', users: 5, icon: '💎', description: 'Alleen voor HC leden.', hc: true },
  { id: 'my_room', name: 'Mijn Kamer', owner: 'Jij', users: 1, icon: '🏠', description: 'Je eigen plekje in het hotel.' },
];

const getAvatarUrl = (figure, direction = 2, headDirection = 2, gesture = 'sml', action = 'std', frame = 0) => {
  let url = `https://www.habbo.nl/habbo-imaging/avatarimage?figure=${figure}&direction=${direction}&head_direction=${headDirection}&gesture=${gesture}&size=m&img_format=png`;
  if (action === 'wlk') url += `&action=wlk&frame=${frame}`;
  if (action === 'sit') url += `&action=sit`;
  if (action === 'wav') url += `&action=wav`;
  return url;
};

const LOBBY_MEUBIS = [
  // De Balie (Receptie)
  { id: 'desk1', name: 'Balie', x: 2, y: 2, icon: 'https://images.habbo.com/c_images/catalogue/icon_4.png', instanceId: 'l1' },
  { id: 'desk2', name: 'Balie', x: 3, y: 2, icon: 'https://images.habbo.com/c_images/catalogue/icon_4.png', instanceId: 'l2' },
  { id: 'desk3', name: 'Balie', x: 4, y: 2, icon: 'https://images.habbo.com/c_images/catalogue/icon_4.png', instanceId: 'l3' },
    { id: 'manager', name: 'Frank', x: 3, y: 1, icon: getAvatarUrl('hr-115-42.hd-190-1.ch-215-62.lg-285-64.sh-300-64', 3, 3), instanceId: 'l4', type: 'avatar' },

  // Grote zithoek (Midden)
  { id: 'sofa1', name: 'VIP Sofa', x: 5, y: 4, icon: 'https://images.habbo.com/c_images/catalogue/icon_club_sofa.png', instanceId: 'l7' },
  { id: 'sofa2', name: 'VIP Sofa', x: 6, y: 4, icon: 'https://images.habbo.com/c_images/catalogue/icon_club_sofa.png', instanceId: 'l8' },
  { id: 'sofa3', name: 'VIP Sofa', x: 4, y: 5, icon: 'https://images.habbo.com/c_images/catalogue/icon_club_sofa.png', instanceId: 'l9' },
  { id: 'sofa4', name: 'VIP Sofa', x: 7, y: 5, icon: 'https://images.habbo.com/c_images/catalogue/icon_club_sofa.png', instanceId: 'l10' },
  
  // Rare corner (Zeldzame items hoek)
  { id: 'dragon1', name: 'Gouden Draak', x: 10, y: 1, icon: 'https://images.habbo.com/c_images/catalogue/icon_gold_dragon.png', instanceId: 'l11' },
  { id: 'throne1', name: 'Troon', x: 10, y: 2, icon: 'https://images.habbo.com/c_images/catalogue/icon_throne.png', instanceId: 'l12' },
  { id: 'duck1', name: 'Gouden Eend', x: 10, y: 3, icon: 'https://images.habbo.com/c_images/catalogue/icon_1.png', instanceId: 'l13' },

  // Planten & Decoratie
  { id: 'plant1', name: 'Yuca Plant', x: 0, y: 0, icon: 'https://images.habbo.com/c_images/catalogue/icon_15.png', instanceId: 'l14' },
  { id: 'plant2', name: 'Yuca Plant', x: 11, y: 0, icon: 'https://images.habbo.com/c_images/catalogue/icon_15.png', instanceId: 'l15' },
  { id: 'plant3', name: 'Yuca Plant', x: 0, y: 11, icon: 'https://images.habbo.com/c_images/catalogue/icon_15.png', instanceId: 'l16' },
  { id: 'plant4', name: 'Yuca Plant', x: 11, y: 11, icon: 'https://images.habbo.com/c_images/catalogue/icon_15.png', instanceId: 'l17' },

  // Bots (Personeel en Gasten)
  { id: 'bot1', name: 'Beveiliging', x: 1, y: 10, icon: getAvatarUrl('hr-893-45.hd-180-2.ch-210-66.lg-270-62.sh-300-62', 2), instanceId: 'l18', type: 'avatar' },
  { id: 'bot2', name: 'Schoonmaker', x: 8, y: 8, icon: getAvatarUrl('hr-115-31.hd-180-1.ch-215-62.lg-285-64.sh-300-64', 4), instanceId: 'l19', type: 'avatar' },
  { id: 'bot3', name: 'DJ Hardwell', x: 1, y: 1, icon: getAvatarUrl('hr-802-31.hd-185-1.ch-804-62.lg-281-64.sh-295-64', 3), instanceId: 'l20', type: 'avatar' },
];

const AVATAR_PRESETS = [
  { name: 'Frank', figure: 'hr-115-42.hd-190-1.ch-215-62.lg-285-64.sh-300-64' },
  { name: 'Classic', figure: 'hr-893-45.hd-180-2.ch-210-66.lg-270-62.sh-300-62' },
  { name: 'Business', figure: 'hr-115-31.hd-180-1.ch-215-62.lg-285-64.sh-300-64' },
  { name: 'Rocker', figure: 'hr-802-31.hd-185-1.ch-804-62.lg-281-64.sh-295-64' },
  { name: 'Disco', figure: 'hr-155-31.hd-180-1.ch-255-70.lg-285-80.sh-300-80' },
];

// CHARACTER CREATOR OPTIONS
const CREATOR_OPTIONS = {
  gender: ['M', 'F'],
  skin: [
    { id: 1, label: 'Licht', color: '#f5d5b8' },
    { id: 2, label: 'Medium', color: '#d4a574' },
    { id: 3, label: 'Donker', color: '#8d5524' },
    { id: 4, label: 'Diep', color: '#5c3310' },
    { id: 5, label: 'Bleek', color: '#ffe0cc' },
    { id: 7, label: 'Warm', color: '#c68642' },
  ],
  hair: {
    M: [
      { id: 115, label: 'Kort' },
      { id: 893, label: 'Stekels' },
      { id: 802, label: 'Punk' },
      { id: 155, label: 'Krullen' },
      { id: 170, label: 'Kaal' },
      { id: 180, label: 'Zijkant' },
      { id: 828, label: 'Mohawk' },
      { id: 890, label: 'Beanie' },
    ],
    F: [
      { id: 515, label: 'Lang' },
      { id: 530, label: 'Staart' },
      { id: 535, label: 'Pony' },
      { id: 560, label: 'Krullen' },
      { id: 570, label: 'Bob' },
      { id: 590, label: 'Opgestoken' },
      { id: 605, label: 'Vlechten' },
      { id: 525, label: 'Steil' },
    ],
  },
  hairColor: [
    { id: 31, label: 'Zwart', color: '#1a1a1a' },
    { id: 42, label: 'Bruin', color: '#6b3a2a' },
    { id: 45, label: 'Blond', color: '#d4a937' },
    { id: 40, label: 'Rood', color: '#c43c2d' },
    { id: 62, label: 'Wit', color: '#e8e8e8' },
    { id: 34, label: 'Blauw', color: '#3366cc' },
    { id: 37, label: 'Groen', color: '#33aa33' },
    { id: 36, label: 'Roze', color: '#ff66aa' },
  ],
  shirt: {
    M: [
      { id: 215, label: 'T-Shirt' },
      { id: 210, label: 'Overhemd' },
      { id: 804, label: 'Leer Jas' },
      { id: 255, label: 'Hoodie' },
      { id: 220, label: 'Polo' },
      { id: 250, label: 'Vest' },
    ],
    F: [
      { id: 615, label: 'Topje' },
      { id: 610, label: 'Blouse' },
      { id: 660, label: 'Jurk Top' },
      { id: 635, label: 'Trui' },
      { id: 620, label: 'Tank Top' },
      { id: 650, label: 'Crop Top' },
    ],
  },
  shirtColor: [
    { id: 62, label: 'Wit', color: '#ffffff' },
    { id: 64, label: 'Zwart', color: '#1a1a1a' },
    { id: 66, label: 'Blauw', color: '#3366cc' },
    { id: 70, label: 'Rood', color: '#cc3333' },
    { id: 80, label: 'Groen', color: '#33aa33' },
    { id: 68, label: 'Geel', color: '#ddcc33' },
    { id: 75, label: 'Roze', color: '#ff66aa' },
    { id: 82, label: 'Oranje', color: '#ff8833' },
  ],
  legs: {
    M: [
      { id: 285, label: 'Jeans' },
      { id: 270, label: 'Broek' },
      { id: 281, label: 'Shorts' },
      { id: 280, label: 'Cargo' },
    ],
    F: [
      { id: 700, label: 'Rok' },
      { id: 695, label: 'Jeans' },
      { id: 710, label: 'Shorts' },
      { id: 696, label: 'Legging' },
    ],
  },
  legsColor: [
    { id: 64, label: 'Zwart', color: '#1a1a1a' },
    { id: 62, label: 'Wit', color: '#ffffff' },
    { id: 66, label: 'Blauw', color: '#3366cc' },
    { id: 80, label: 'Groen', color: '#33aa33' },
    { id: 70, label: 'Rood', color: '#cc3333' },
    { id: 82, label: 'Bruin', color: '#8b4513' },
  ],
  shoes: {
    M: [
      { id: 300, label: 'Sneakers' },
      { id: 295, label: 'Laarzen' },
      { id: 305, label: 'Slippers' },
    ],
    F: [
      { id: 730, label: 'Hakken' },
      { id: 735, label: 'Sneakers' },
      { id: 740, label: 'Laarzen' },
    ],
  },
  shoesColor: [
    { id: 64, label: 'Zwart', color: '#1a1a1a' },
    { id: 62, label: 'Wit', color: '#ffffff' },
    { id: 80, label: 'Bruin', color: '#8b4513' },
    { id: 66, label: 'Blauw', color: '#3366cc' },
    { id: 70, label: 'Rood', color: '#cc3333' },
  ],
};

const buildFigureString = (parts) => {
  return `hr-${parts.hair}-${parts.hairColor}.hd-${parts.head}-${parts.skin}.ch-${parts.shirt}-${parts.shirtColor}.lg-${parts.legs}-${parts.legsColor}.sh-${parts.shoes}-${parts.shoesColor}`;
};

function App() {
  const { address, isConnected } = useAccount();
  const { connect } = useConnect();

  const getInitialState = (key, defaultValue) => {
    const saved = localStorage.getItem(key);
    try { return saved ? JSON.parse(saved) : defaultValue; } catch { return defaultValue; }
  };

  // Character Creation
  const [characterCreated, setCharacterCreated] = useState(() => getInitialState('characterCreated', false));
  const [playerName, setPlayerName] = useState(() => getInitialState('playerName', ''));
  const [creatorGender, setCreatorGender] = useState('M');
  const [creatorTab, setCreatorTab] = useState('body'); // body, hair, shirt, legs, shoes
  const [creatorParts, setCreatorParts] = useState({
    hair: 115, hairColor: 42, head: 190, skin: 1,
    shirt: 215, shirtColor: 62, legs: 285, legsColor: 64,
    shoes: 300, shoesColor: 64,
  });
  const [creatorDirection, setCreatorDirection] = useState(2);

  // UI States
  const [gameState, setGameState] = useState('splash'); 
  const [activeWindow, setActiveWindow] = useState(null);
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [messengerFriend, setMessengerFriend] = useState(null); // Private chat
  const [habboAlert, setHabboAlert] = useState(null); // { title, message }
  const [purseOpen, setPurseOpen] = useState(false);
  const [notifications, setNotifications] = useState([]); // [{ id, title, text }]
  const [chatMode, setChatMode] = useState('say'); // say, whisper, shout
  const [contextMenu, setContextMenu] = useState(null); // { x, y, type, data }
  const [inventoryTab, setInventoryTab] = useState('meubi'); // meubi, badges, pets
  const [tradingWith, setTradingWith] = useState(null); // name of friend
  const [questActive, setQuestActive] = useState(true);
  const [maintenance, setMaintenance] = useState(false);
  const [placingMeubi, setPlacingMeubi] = useState(null); // The meubi currently being placed
  const [hoverTile, setHoverTile] = useState(null); // The tile currently being hovered
  const [bottleRotation, setBottleRotation] = useState({}); // { instanceId: rotation }
  const [bottleSpinning, setBottleSpinning] = useState({}); // { instanceId: true/false }
  
  // Stats
  const [credits, setCredits] = useState(() => getInitialState('credits', 50));
  const [duckets, setDuckets] = useState(() => getInitialState('duckets', 100));
  const [diamonds, setDiamonds] = useState(() => getInitialState('diamonds', 0));
  const [isHC, setIsHC] = useState(() => getInitialState('isHC', false));
  
  // Game Logic
  const [isLoading, setIsLoading] = useState(false);
  const [meubis, setMeubis] = useState(() => getInitialState('meubis', []));
  const [inventory, setInventory] = useState(() => getInitialState('inventory', []));
  const [avatarFigure, setAvatarFigure] = useState(() => getInitialState('avatarFigure', 'hr-115-42.hd-190-1.ch-215-62.lg-285-64.sh-300-64'));
  const [avatarAction, setAvatarAction] = useState('sml'); // Gesture/Action
  const [avatarAnim, setAvatarAnim] = useState(null); // Animation state (wave, dance)
  const [walkFrame, setWalkFrame] = useState(0);
  const [frankPos, setFrankPos] = useState({ x: 4, y: 4 });
  const [frankDir, setFrankDir] = useState(2); // 0-7
  const [headDir, setHeadDir] = useState(2);
  const [isWalking, setIsWalking] = useState(false);
  const [walkDistance, setWalkDistance] = useState(0);
  const [currentRoom, setCurrentRoom] = useState(ROOMS[4]); // Default to "Mijn Kamer"
  const [roomChats, setRoomChats] = useState(() => getInitialState('roomChats', {}));
  const [chatInput, setChatInput] = useState("");
  const [showRoomInfo, setShowRoomInfo] = useState(false);
  const chatScrollRef = useRef(null);
  const roomEngineRef = useRef(null);
  const [activeBubbles, setActiveBubbles] = useState({}); // { userName: { text, mode, timer } }
  const [, setBubbleTick] = useState(0); // Force re-render for bubble positions
  const [friends] = useState([
    { name: 'Frank', figure: 'hr-115-42.hd-190-1.ch-215-62.lg-285-64.sh-300-64', online: true },
    { name: 'Beveiliging', figure: 'hr-893-45.hd-180-2.ch-210-66.lg-270-62.sh-300-62', online: true },
    { name: 'DJ Hardwell', figure: 'hr-802-31.hd-185-1.ch-804-62.lg-281-64.sh-295-64', online: true },
    { name: 'Schoonmaker', figure: 'hr-115-31.hd-180-1.ch-215-62.lg-285-64.sh-300-64', online: false },
  ]);

  // Walking Frame Cycle
  useEffect(() => {
    let interval;
    if (isWalking) {
      interval = setInterval(() => {
        setWalkFrame(prev => (prev + 1) % 4);
      }, 125); // 500ms / 4 frames = 125ms per frame
    } else {
      setWalkFrame(0);
    }
    return () => clearInterval(interval);
  }, [isWalking]);

  const [frankLobbyDir, setFrankLobbyDir] = useState(3);

  // Frank Lobby Animation
  useEffect(() => {
    if (currentRoom.id === 'lobby') {
      const interval = setInterval(() => {
        setFrankLobbyDir(Math.floor(Math.random() * 8));
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [currentRoom.id]);

  // Persistence
  useEffect(() => {
    localStorage.setItem('credits', JSON.stringify(credits));
    localStorage.setItem('duckets', JSON.stringify(duckets));
    localStorage.setItem('diamonds', JSON.stringify(diamonds));
    localStorage.setItem('isHC', JSON.stringify(isHC));
    localStorage.setItem('meubis', JSON.stringify(meubis));
    localStorage.setItem('inventory', JSON.stringify(inventory));
    localStorage.setItem('avatarFigure', JSON.stringify(avatarFigure));
    localStorage.setItem('roomChats', JSON.stringify(roomChats));
    localStorage.setItem('characterCreated', JSON.stringify(characterCreated));
    localStorage.setItem('playerName', JSON.stringify(playerName));
  }, [credits, duckets, diamonds, isHC, meubis, inventory, avatarFigure, roomChats, characterCreated, playerName]);

  // Update bubble positions while walking or when bubbles are active
  useEffect(() => {
    const hasBubbles = Object.keys(activeBubbles).length > 0;
    if (!hasBubbles) return;
    const interval = setInterval(() => {
      setBubbleTick(t => t + 1);
    }, 50);
    return () => clearInterval(interval);
  }, [activeBubbles]);

  // Auto-scroll chat when new messages arrive
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [roomChats, currentRoom.id]);

  // Helper: get screen position of an avatar element for speech bubbles
  const getAvatarScreenPos = (name) => {
    if (!roomEngineRef.current) return null;
    const el = roomEngineRef.current.closest('.room-view')?.querySelector(`[data-avatar-name="${name}"]`);
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const containerRect = roomEngineRef.current.closest('.room-view')?.getBoundingClientRect();
    if (!containerRect) return null;
    return {
      x: rect.left + rect.width / 2 - containerRect.left,
      y: rect.top - containerRect.top,
    };
  };

  // Show room info on room change
  useEffect(() => {
    setShowRoomInfo(true);
    const timer = setTimeout(() => setShowRoomInfo(false), 5000);
    return () => clearTimeout(timer);
  }, [currentRoom.id]);

  // Yield Loop
  useEffect(() => {
    const interval = setInterval(() => {
      const income = meubis.reduce((acc, m) => acc + (m.yield || 0), 0);
      if (income > 0) setCredits(prev => prev + income);
      
      // Random Manager message in Lobby
      if (currentRoom.id === 'lobby' && Math.random() > 0.95) {
        const quotes = ["Welkom in het USDT Hotel!", "Geniet van je verblijf.", "Heb je de nieuwe Plasto meubels al gezien?", "Check de catalogus voor vette deals!"];
        const quote = quotes[Math.floor(Math.random() * quotes.length)];
        addChatMessage("Frank", quote);
      }
    }, 15000); // Verhoogd naar 15 seconden
    return () => clearInterval(interval);
  }, [meubis, currentRoom.id]);

  const addChatMessage = (user, text) => {
    const id = Date.now() + Math.random();
    const isPlayer = (user === "Jij" || user === playerName);
    const currentMode = isPlayer ? chatMode : 'say';
    const formattedText = currentMode === 'whisper' ? `(fluistert) ${text}` : currentMode === 'shout' ? `${text.toUpperCase()}!!` : text;
    
    setRoomChats(prev => {
      const currentRoomChat = prev[currentRoom.id] || [];
      const newMessage = { id, user, text: formattedText, mode: currentMode };
      const updatedChat = [...currentRoomChat, newMessage].slice(-50);
      return { ...prev, [currentRoom.id]: updatedChat };
    });

    // Show speech bubble above the character's head
    let bubbleUser = user === "Jij" ? (playerName || "Jij") : user;
    // Map "Manager" to "Frank" so the bubble appears above Frank's avatar
    if (bubbleUser === "Manager") bubbleUser = "Frank";
    // Don't show head bubbles for system messages
    if (bubbleUser === "Systeem") return;

    setActiveBubbles(prev => {
      // Clear existing timer for this user
      if (prev[bubbleUser]?.timer) clearTimeout(prev[bubbleUser].timer);
      const timer = setTimeout(() => {
        setActiveBubbles(p => {
          const next = { ...p };
          delete next[bubbleUser];
          return next;
        });
      }, 6000);
      return { ...prev, [bubbleUser]: { text: formattedText, mode: currentMode, timer } };
    });
  };

  const addNotification = (title, text) => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, title, text }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const buyMeubi = (item) => {
    if (item.hc && !isHC) {
      setHabboAlert({ title: 'VIP Nodig', message: 'Dit item is alleen voor VIP leden! Word lid via de HC-badge.' });
      return;
    }
    // TEST MODUS: Als de gebruiker minder dan de prijs heeft, geven we het item alsnog gratis voor testdoeleinden
    const newItem = { ...item, instanceId: Date.now() };
    setInventory(prev => [...prev, newItem]);
    
    if (credits >= item.price) {
      setCredits(prev => prev - item.price);
      addChatMessage("Manager", `Mooie aankoop! De ${item.name} staat in je hand.`);
    } else {
      addChatMessage("Systeem", `Test-modus: Je hebt de ${item.name} gratis gekregen omdat je te weinig USDT hebt!`);
    }
  };

  const getDirection = (from, to) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    if (dx === 0 && dy === 0) return frankDir;

    // Based on the CSS transform rotateZ(-45deg):
    // X+ is visually Up-Right (Habbo Direction 0)
    // Y+ is visually Down-Right (Habbo Direction 2)
    // We use atan2 and map 0 degrees (X+) to Direction 0
    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    
    let dir = Math.round(angle / 45) % 8;
    if (dir < 0) dir += 8;
    
    return dir;
  };

  const handleTileHover = (x, y) => {
    setHoverTile({ x, y });
    if (!isWalking) {
      const dir = getDirection(frankPos, { x, y });
      setFrankDir(dir);
      setHeadDir(dir);
    }
  };

  const handleTileClick = (x, y) => {
    // console.log("Tile clicked:", x, y, "Placing meubi:", placingMeubi); // Debug log
    if (activeWindow && activeWindow !== 'inventory') return;

    if (placingMeubi) {
      if (currentRoom.id !== 'my_room') {
        addChatMessage("Manager", "Je kunt hier geen meubels plaatsen! Ga naar 'Mijn Kamer'.");
        return;
      }
      const newMeubi = { ...placingMeubi, x, y };
      setMeubis(prev => [...prev, newMeubi]);
      setInventory(prev => prev.filter(i => i.instanceId !== placingMeubi.instanceId));
      setPlacingMeubi(null);
      setHoverTile(null);
      addChatMessage("Manager", `Je hebt de ${placingMeubi.name} geplaatst!`);
      return;
    }

    const dx = x - frankPos.x;
    const dy = y - frankPos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance === 0) return;

    const dir = getDirection(frankPos, { x, y });
    setFrankDir(dir);
    setHeadDir(dir);
    setWalkDistance(distance);
    setIsWalking(true);
    
    // Set position
    setFrankPos({ x, y });
    
    // Habbo walks at ~0.5s per tile. 
    const duration = distance * 500; 
    
    // Clear any existing timeout
    if (window.walkTimeout) clearTimeout(window.walkTimeout);
    
    window.walkTimeout = setTimeout(() => {
      setIsWalking(false);
      setWalkDistance(0);
    }, duration);
  };

  const spinBottle = (instanceId) => {
    if (bottleSpinning[instanceId]) return; // Al aan het draaien
    setBottleSpinning(prev => ({ ...prev, [instanceId]: true }));
    
    const targetRotation = (bottleRotation[instanceId] || 0) + 720 + Math.floor(Math.random() * 360);
    setBottleRotation(prev => ({ ...prev, [instanceId]: targetRotation }));
    
    setTimeout(() => {
      setBottleSpinning(prev => ({ ...prev, [instanceId]: false }));
      const finalAngle = targetRotation % 360;
      const directions = ['Noord', 'Noord-Oost', 'Oost', 'Zuid-Oost', 'Zuid', 'Zuid-West', 'West', 'Noord-West'];
      const dirIndex = Math.floor(((finalAngle + 22.5) % 360) / 45);
      addChatMessage("Systeem", `🍾 De fles wijst naar: ${directions[dirIndex]}!`);
    }, 3000);
  };

  const placeMeubi = (item) => {
    setPlacingMeubi(item);
    addChatMessage("Manager", `Klik in de kamer om de ${item.name} neer te zetten.`);
  };

  const joinRoom = (room) => {
    if (room.hc && !isHC) {
      setHabboAlert({ title: 'VIP Kamer', message: 'Deze kamer is alleen voor VIP leden! Word lid om toegang te krijgen.' });
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setCurrentRoom(room);
      setGameState('room');
      setActiveWindow(null);
      setIsLoading(false);
      addChatMessage("Manager", `Je bent nu in: ${room.name}`);
      
      if (room.id === 'lobby') {
        setTimeout(() => {
          addChatMessage("Frank", "Welkom in de lobby! Klik op me om te praten of kijk rond.");
        }, 500);
      }
    }, 2000);
  };

  if (maintenance) {
    return (
      <div className="maintenance-screen">
        <div className="maintenance-frank"></div>
        <div className="maintenance-title">Hotel in Onderhoud</div>
        <p>We zijn even bezig met het poetsen van de vloeren. Kom later terug!</p>
        <button className="btn-habbo-green" style={{ marginTop: '20px' }} onClick={() => setMaintenance(false)}>PROBEER OPNIEUW</button>
      </div>
    );
  }

  if (gameState === 'splash') {
    return (
      <div className="usdt-splash-v5">
        <div className="registration-teaser"></div>
        <div className="splash-ui" style={{ zIndex: 2 }}>
          <div className="logo-v2" style={{ fontSize: '4rem' }}>USDT HOTEL</div>
          <p className="splash-tagline">De meest realistische crypto-hotel ervaring ooit.</p>
          <div className="splash-buttons">
            <button className="btn-habbo-green-big" onClick={() => { 
              if (!characterCreated) {
                setGameState('character_creator');
              } else {
                setGameState('hotelview');
              }
            }}>
              <i className="icon-habbo-sprite icon-habbo-habbo" style={{ filter: 'brightness(0) invert(1)', transform: 'scale(1.5)' }}></i>
              {characterCreated ? 'GA NAAR HOTEL' : 'MAAK JE CHARACTER'}
            </button>
            {!isConnected && (
              <button className="btn-habbo-blue" style={{ fontSize: '1.2rem', padding: '25px 50px', borderRadius: '8px', borderBottomWidth: '4px' }} onClick={() => connect({ connector: injected() })}>VERBIND WALLET</button>
            )}
          </div>
          <div style={{ marginTop: '30px', color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem', cursor: 'pointer' }} onClick={() => setMaintenance(true)}>
            Systeem Status: Operationeel
          </div>
        </div>
      </div>
    );
  }

  // CHARACTER CREATOR SCREEN
  if (gameState === 'character_creator') {
    const previewFigure = buildFigureString(creatorParts);
    const currentHairOptions = CREATOR_OPTIONS.hair[creatorGender] || CREATOR_OPTIONS.hair.M;
    const currentShirtOptions = CREATOR_OPTIONS.shirt[creatorGender] || CREATOR_OPTIONS.shirt.M;
    const currentLegsOptions = CREATOR_OPTIONS.legs[creatorGender] || CREATOR_OPTIONS.legs.M;
    const currentShoesOptions = CREATOR_OPTIONS.shoes[creatorGender] || CREATOR_OPTIONS.shoes.M;

    const handleGenderSwitch = (g) => {
      setCreatorGender(g);
      // Reset to first option of new gender
      const hair = CREATOR_OPTIONS.hair[g][0];
      const shirt = CREATOR_OPTIONS.shirt[g][0];
      const legs = CREATOR_OPTIONS.legs[g][0];
      const shoes = CREATOR_OPTIONS.shoes[g][0];
      setCreatorParts(prev => ({
        ...prev,
        hair: hair.id,
        head: g === 'F' ? 600 : 190,
        shirt: shirt.id,
        legs: legs.id,
        shoes: shoes.id,
      }));
    };

    const finishCreation = () => {
      if (!playerName.trim()) {
        setHabboAlert({ title: 'Naam Vereist', message: 'Vul een naam in voor je Habbo!' });
        return;
      }
      if (playerName.trim().length < 3) {
        setHabboAlert({ title: 'Naam Te Kort', message: 'Je naam moet minimaal 3 tekens lang zijn.' });
        return;
      }
      const finalFigure = buildFigureString(creatorParts);
      setAvatarFigure(finalFigure);
      setCharacterCreated(true);
      setGameState('hotelview');
    };

    return (
      <div className="creator-screen">
        <div className="creator-container">
          {/* HEADER */}
          <div className="creator-header">
            <div className="logo-v2" style={{ fontSize: '1.5rem', marginBottom: '5px' }}>USDT HOTEL</div>
            <h2 className="creator-title">Maak Je Habbo</h2>
            <p className="creator-subtitle">Kies je look en begin je avontuur!</p>
          </div>

          <div className="creator-body">
            {/* LEFT: PREVIEW */}
            <div className="creator-preview">
              <div className="creator-preview-stage">
                <img 
                  src={`https://www.habbo.nl/habbo-imaging/avatarimage?figure=${previewFigure}&direction=${creatorDirection}&head_direction=${creatorDirection}&gesture=sml&size=l&img_format=png`} 
                  alt="Preview" 
                  className="creator-avatar-img"
                />
              </div>
              <div className="creator-rotate-btns">
                <button className="btn-rotate" onClick={() => setCreatorDirection((creatorDirection + 7) % 8)}>◀</button>
                <span className="rotate-label">Draai</span>
                <button className="btn-rotate" onClick={() => setCreatorDirection((creatorDirection + 1) % 8)}>▶</button>
              </div>
              <div className="creator-name-input">
                <label>Jouw Naam:</label>
                <input 
                  type="text" 
                  value={playerName} 
                  onChange={(e) => setPlayerName(e.target.value.slice(0, 15))} 
                  placeholder="Kies een naam..." 
                  maxLength={15}
                  className="creator-input"
                />
              </div>
            </div>

            {/* RIGHT: OPTIONS */}
            <div className="creator-options">
              {/* GENDER SELECTOR */}
              <div className="creator-gender-row">
                <button 
                  className={`gender-btn ${creatorGender === 'M' ? 'active' : ''}`} 
                  onClick={() => handleGenderSwitch('M')}
                >
                  ♂ Jongen
                </button>
                <button 
                  className={`gender-btn ${creatorGender === 'F' ? 'active' : ''}`} 
                  onClick={() => handleGenderSwitch('F')}
                >
                  ♀ Meisje
                </button>
              </div>

              {/* TABS */}
              <div className="creator-tabs">
                <button className={`creator-tab ${creatorTab === 'body' ? 'active' : ''}`} onClick={() => setCreatorTab('body')}>Huid</button>
                <button className={`creator-tab ${creatorTab === 'hair' ? 'active' : ''}`} onClick={() => setCreatorTab('hair')}>Haar</button>
                <button className={`creator-tab ${creatorTab === 'shirt' ? 'active' : ''}`} onClick={() => setCreatorTab('shirt')}>Shirt</button>
                <button className={`creator-tab ${creatorTab === 'legs' ? 'active' : ''}`} onClick={() => setCreatorTab('legs')}>Broek</button>
                <button className={`creator-tab ${creatorTab === 'shoes' ? 'active' : ''}`} onClick={() => setCreatorTab('shoes')}>Schoenen</button>
              </div>

              {/* TAB CONTENT */}
              <div className="creator-tab-content">
                {creatorTab === 'body' && (
                  <div className="creator-section">
                    <h4>Huidskleur</h4>
                    <div className="creator-color-grid">
                      {CREATOR_OPTIONS.skin.map(s => (
                        <div 
                          key={s.id} 
                          className={`color-swatch skin-swatch ${creatorParts.skin === s.id ? 'active' : ''}`}
                          style={{ background: s.color }}
                          title={s.label}
                          onClick={() => setCreatorParts(prev => ({ ...prev, skin: s.id }))}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {creatorTab === 'hair' && (
                  <div className="creator-section">
                    <h4>Kapsel</h4>
                    <div className="creator-item-grid">
                      {currentHairOptions.map(h => (
                        <button 
                          key={h.id} 
                          className={`creator-item-btn ${creatorParts.hair === h.id ? 'active' : ''}`}
                          onClick={() => setCreatorParts(prev => ({ ...prev, hair: h.id }))}
                        >
                          {h.label}
                        </button>
                      ))}
                    </div>
                    <h4 style={{ marginTop: '15px' }}>Haarkleur</h4>
                    <div className="creator-color-grid">
                      {CREATOR_OPTIONS.hairColor.map(c => (
                        <div 
                          key={c.id} 
                          className={`color-swatch ${creatorParts.hairColor === c.id ? 'active' : ''}`}
                          style={{ background: c.color }}
                          title={c.label}
                          onClick={() => setCreatorParts(prev => ({ ...prev, hairColor: c.id }))}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {creatorTab === 'shirt' && (
                  <div className="creator-section">
                    <h4>Bovenkleding</h4>
                    <div className="creator-item-grid">
                      {currentShirtOptions.map(s => (
                        <button 
                          key={s.id} 
                          className={`creator-item-btn ${creatorParts.shirt === s.id ? 'active' : ''}`}
                          onClick={() => setCreatorParts(prev => ({ ...prev, shirt: s.id }))}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                    <h4 style={{ marginTop: '15px' }}>Kleur</h4>
                    <div className="creator-color-grid">
                      {CREATOR_OPTIONS.shirtColor.map(c => (
                        <div 
                          key={c.id} 
                          className={`color-swatch ${creatorParts.shirtColor === c.id ? 'active' : ''}`}
                          style={{ background: c.color }}
                          title={c.label}
                          onClick={() => setCreatorParts(prev => ({ ...prev, shirtColor: c.id }))}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {creatorTab === 'legs' && (
                  <div className="creator-section">
                    <h4>Onderkleding</h4>
                    <div className="creator-item-grid">
                      {currentLegsOptions.map(l => (
                        <button 
                          key={l.id} 
                          className={`creator-item-btn ${creatorParts.legs === l.id ? 'active' : ''}`}
                          onClick={() => setCreatorParts(prev => ({ ...prev, legs: l.id }))}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                    <h4 style={{ marginTop: '15px' }}>Kleur</h4>
                    <div className="creator-color-grid">
                      {CREATOR_OPTIONS.legsColor.map(c => (
                        <div 
                          key={c.id} 
                          className={`color-swatch ${creatorParts.legsColor === c.id ? 'active' : ''}`}
                          style={{ background: c.color }}
                          title={c.label}
                          onClick={() => setCreatorParts(prev => ({ ...prev, legsColor: c.id }))}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {creatorTab === 'shoes' && (
                  <div className="creator-section">
                    <h4>Schoenen</h4>
                    <div className="creator-item-grid">
                      {currentShoesOptions.map(s => (
                        <button 
                          key={s.id} 
                          className={`creator-item-btn ${creatorParts.shoes === s.id ? 'active' : ''}`}
                          onClick={() => setCreatorParts(prev => ({ ...prev, shoes: s.id }))}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                    <h4 style={{ marginTop: '15px' }}>Kleur</h4>
                    <div className="creator-color-grid">
                      {CREATOR_OPTIONS.shoesColor.map(c => (
                        <div 
                          key={c.id} 
                          className={`color-swatch ${creatorParts.shoesColor === c.id ? 'active' : ''}`}
                          style={{ background: c.color }}
                          title={c.label}
                          onClick={() => setCreatorParts(prev => ({ ...prev, shoesColor: c.id }))}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <div className="creator-footer">
            <button className="btn-habbo-blue" style={{ padding: '12px 30px' }} onClick={() => setGameState('splash')}>
              ◀ TERUG
            </button>
            <button className="btn-habbo-green-big" onClick={finishCreation}>
              CHECK IN! ▶
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="usdt-v2-client">
      {isLoading && (
        <div className="habbo-loader">
          <div className="logo-v2" style={{ color: '#fff', fontSize: '3rem', marginBottom: '30px' }}>USDT HOTEL</div>
          <div className="habbo-loader-bar">
            <div className="habbo-loader-fill"></div>
          </div>
          <p style={{ marginTop: '10px' }}>Kamer laden...</p>
        </div>
      )}
      {/* AUTHENTIC HABBO WEB HEADER */}
      <header className="habbo-web-header">
        <div className="logo-v2" style={{ color: '#fff', fontSize: '1.2rem', margin: '0 20px 0 0', textShadow: '2px 2px 0 #000', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <i className="icon-habbo-sprite icon-habbo-habbo"></i>
          USDT HOTEL
        </div>
        <nav className="habbo-nav-links">
          <a href="#" className={`nav-link-v3 nav-link-hotel ${gameState === 'hotelview' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setGameState('hotelview'); setCurrentRoom(ROOMS[0]); }}>Hotel</a>
          <a href="#" className="nav-link-v3 nav-link-nav" onClick={(e) => { e.preventDefault(); setActiveWindow('navigator'); }}>Navigator</a>
          <a href="#" className="nav-link-v3 nav-link-shop" onClick={(e) => { e.preventDefault(); setActiveWindow('catalogus'); }}>Shop</a>
          <a href="#" className="nav-link-v3 nav-link-inv" onClick={(e) => { e.preventDefault(); setActiveWindow('inventory'); }}>Mijn Spullen</a>
        </nav>
      </header>

      {/* CLASSIC TOP INFO BAR WITH MENU INLINE */}
      <div className="usdt-infobar">
        <div className="infobar-left">
          <button className={`tool-btn-mini ${activeWindow === 'navigator' ? 'active' : ''}`} title="Navigator" onClick={() => setActiveWindow('navigator')}>
            <div className="icon-habbo-sprite icon-nav-mini"></div>
          </button>
          <button className={`tool-btn-mini ${activeWindow === 'catalogus' ? 'active' : ''}`} title="Catalogus" onClick={() => setActiveWindow('catalogus')}>
            <div className="icon-habbo-sprite icon-shop-mini"></div>
          </button>
          <button className={`tool-btn-mini ${activeWindow === 'inventory' ? 'active' : ''}`} title="Inventaris" onClick={() => setActiveWindow('inventory')}>
            <div className="icon-habbo-sprite icon-inv-mini"></div>
          </button>
        </div>
        
        <div className="infobar-right">
          <div className="currency-bar-v3" onClick={() => setPurseOpen(!purseOpen)} style={{ cursor: 'pointer' }}>
            <div className="currency-item" title="Credits">
              <CreditsIcon style={{ marginRight: '5px' }} />
              {Math.floor(credits)}
            </div>
            <div className="currency-item" title="Duckets">
              <DucketIcon style={{ marginRight: '5px' }} />
              {Math.floor(duckets)}
            </div>
            <div className="currency-item" title="Diamonds">
              <DiamondIcon style={{ marginRight: '5px' }} />
              {Math.floor(diamonds)}
            </div>
        </div>
        <div className={`hc-badge ${isHC ? 'active' : ''}`} onClick={() => setIsHC(!isHC)}>
          <VipIcon style={{ marginRight: '5px' }} />
          {isHC ? 'VIP' : 'Word VIP'}
          </div>
        </div>
      </div>

      <main className="usdt-main-viewport">
        {gameState === 'hotelview' ? (
          <div className="hotel-view-container">
            <div className="hotel-info-overlay">
              <i className="icon-habbo-sprite icon-habbo-habbo" style={{ transform: 'scale(2)', marginBottom: '20px' }}></i>
              <h2>Welkom terug in USDT Hotel!</h2>
              <p>Er zijn momenteel <b>150</b> Habbo's online en <b>42</b> kamers open.</p>
              <button className="btn-habbo-green" onClick={() => joinRoom(ROOMS[0])}>GA NAAR DE LOBBY</button>
            </div>

            <div className="hotel-news-card">
              <div className="news-image"></div>
              <div className="news-content">
                <h4>Nieuw: USDT Plasto!</h4>
                <p>De klassieke Plasto lijn is nu verkrijgbaar in de catalogus. Richt je kamer vandaag nog in!</p>
                <button className="btn-habbo-green" style={{ marginTop: '10px', fontSize: '0.6rem', padding: '8px 15px' }} onClick={() => setActiveWindow('catalogus')}>BEKIJK SHOP</button>
              </div>
            </div>
          </div>
        ) : (
          <div className={`room-view room-bg-${currentRoom.id}`}>
            {/* PLACEMENT OVERLAY */}
            {placingMeubi && (
              <div style={{ position: 'absolute', top: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 3000 }}>
                <button 
                  className="btn-habbo-red" 
                  style={{ fontSize: '0.7rem' }}
                  onClick={() => {
                    setInventory(prev => [...prev, placingMeubi]);
                    setPlacingMeubi(null);
                    setHoverTile(null);
                    addChatMessage("Manager", "Item terug in je hand geplaatst.");
                  }}
                >
                  TERUG NAAR HAND
                </button>
              </div>
            )}

            <div className="chat-log-panel" ref={chatScrollRef}>
              {(roomChats[currentRoom.id] || []).map(m => (
                <div key={m.id} className={`chat-log-msg mode-${m.mode || 'say'} ${m.user === 'Manager' || m.user === 'Frank' ? 'staff' : ''}`}>
                  <span className="chat-log-name">{m.user}:</span> {m.text}
                </div>
              ))}
            </div>
            
          <div ref={roomEngineRef} className={`iso-room-engine room-type-${currentRoom.id}`}>
            <div className="iso-floor">
              {Array.from({ length: 144 }).map((_, i) => (
                <div 
                  key={i} 
                  className="iso-tile" 
                  onMouseEnter={() => handleTileHover(i % 12, Math.floor(i / 12))}
                  onClick={() => handleTileClick(i % 12, Math.floor(i / 12))} 
                />
              ))}
            </div>
            <div className="iso-wall left"></div>
            <div className="iso-wall right">
              <div className="iso-door"></div>
            </div>

            {/* ROOM SIDEBAR */}
            <div className="room-sidebar-v3">
              <div className="sidebar-btn-v3" title="Instellingen" onClick={() => setActiveWindow('room_settings')}>
                <i className="icon-habbo-sprite icon-habbo-habbo" style={{ filter: 'brightness(0) invert(1)', transform: 'scale(0.8)' }}></i>
              </div>
              <div className="sidebar-btn-v3" title="Help" onClick={() => setHabboAlert({ title: 'Help & Support', message: 'Welkom in USDT Hotel! Je kunt meubels kopen in de shop en je kamer inrichten. Gebruik /pickall om alles op te pakken.' })}>
                <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>?</span>
              </div>
              <div className="sidebar-btn-v3" title="Favoriet" onClick={() => setHabboAlert({ title: 'Kamer Favoriet', message: 'Deze kamer is toegevoegd aan je favorieten!' })}>
                <i className="icon-habbo-sprite icon-habbo-heart" style={{ filter: 'brightness(0) invert(1)', transform: 'scale(0.8)' }}></i>
              </div>
              <div className="sidebar-btn-v3" title="Like" onClick={() => addChatMessage("Systeem", "Je vindt deze kamer leuk!")}>
                <div className="icon-habbo-sprite" style={{ backgroundPosition: '-354px -319px', width: '22px', height: '24px', filter: 'brightness(0) invert(1)', transform: 'scale(0.7)' }}></div>
              </div>
            </div>

            {/* PLACEMENT PREVIEW (Only in my_room) */}
            {placingMeubi && hoverTile && currentRoom.id === 'my_room' && (
                <div 
                  className={`iso-object placing-preview type-${placingMeubi.id}`} 
                  style={{ 
                    left: `${hoverTile.x * 128}px`, 
                    top: `${hoverTile.y * 128}px`, 
                    zIndex: 2000,
                    opacity: 0.6,
                    pointerEvents: 'none'
                  }}
                >
                  {placingMeubi.icon.startsWith('http') || placingMeubi.icon.startsWith('/') ? (
                    <img src={placingMeubi.icon} className="meubi-render" alt={placingMeubi.name} />
                  ) : (
                    <span className="meubi-sprite">{placingMeubi.icon}</span>
                  )}
                </div>
              )}

              {/* RENDER MEUBIS: Either Lobby or User's Room */}
              {(currentRoom.id === 'lobby' ? LOBBY_MEUBIS : meubis).map(m => (
                <div 
                  key={m.instanceId} 
                  className={`iso-object placed-meubi ${currentRoom.id !== 'my_room' ? 'readonly' : ''} type-${m.id}`}
                  style={{ left: `${m.x * 128}px`, top: `${m.y * 128}px`, zIndex: m.y * 12 + m.x }}
                  data-avatar-name={m.type === 'avatar' ? m.name : undefined}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (currentRoom.id !== 'my_room') {
                      addChatMessage(m.name, "Welkom in het USDT Hotel! Geniet van je verblijf.");
                      return;
                    };
                    if (placingMeubi) return;
                    setPlacingMeubi(m);
                    setMeubis(prev => prev.filter(p => p.instanceId !== m.instanceId));
                    addChatMessage("Manager", `Verplaats de ${m.name}...`);
                  }}
                >
                  <div className="avatar-shadow"></div>
                  {m.id === 'bottle' ? (
                    <img 
                      src="/bottle_icon.png" 
                      className="meubi-render" 
                      alt={m.name}
                      style={{ 
                        width: '48px', 
                        height: '48px',
                        transform: `rotate(${bottleRotation[m.instanceId] || 0}deg)`,
                        transition: bottleSpinning[m.instanceId] ? 'transform 3s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none',
                        cursor: 'pointer',
                        imageRendering: 'pixelated'
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (currentRoom.id === 'my_room') {
                          spinBottle(m.instanceId);
                        }
                      }}
                    />
                  ) : m.type === 'avatar' ? (
                    <img 
                      src={m.id === 'manager' ? getAvatarUrl('hr-115-42.hd-190-1.ch-215-62.lg-285-64.sh-300-64', frankLobbyDir, frankLobbyDir) : m.icon} 
                      className="avatar-render" 
                      alt={m.name} 
                    />
                  ) : (
                    m.icon.startsWith('http') || m.icon.startsWith('/') ? (
                      <img src={m.icon} className="meubi-render" alt={m.name} />
                    ) : (
                  <span className="meubi-sprite">{m.icon}</span>
                    )
                  )}
                  {currentRoom.id === 'my_room' && <div className="meubi-action-label">VERPLAATS</div>}
                </div>
              ))}

                <div className={`iso-avatar ${isWalking ? 'walking' : ''} ${activeWindow === 'avatar_actions' ? 'selected' : ''}`} 
                     data-avatar-name={playerName || 'Jij'}
                     style={{ 
                       left: `${frankPos.x * 128}px`, 
                       top: `${frankPos.y * 128}px`, 
                       zIndex: frankPos.y * 12 + frankPos.x + 1,
                       cursor: 'pointer',
                       transition: isWalking 
                        ? `left ${walkDistance * 0.5}s linear, 
                           top ${walkDistance * 0.5}s linear`
                        : 'none'
                     }}
                     onClick={(e) => { e.stopPropagation(); setActiveWindow('avatar_actions'); }}
                >
                  <div className="avatar-shadow"></div>
                  <img 
                    src={getAvatarUrl(avatarFigure, frankDir, headDir, avatarAction, isWalking ? 'wlk' : 'std', walkFrame)} 
                    className={`avatar-render ${avatarAnim ? `anim-${avatarAnim}` : ''}`} 
                    alt="Player" 
                  />
                </div>
            </div>
          
          {/* SPEECH BUBBLES OVERLAY (flat, outside iso-engine) */}
          {Object.entries(activeBubbles).map(([name, bubble]) => {
            const pos = getAvatarScreenPos(name);
            if (!pos) return null;
            return (
              <div 
                key={name} 
                className={`speech-overlay-bubble mode-${bubble.mode || 'say'}`}
                style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
              >
                <span className="speech-overlay-name">{name}</span>
                <span className="speech-overlay-text">{bubble.text}</span>
              </div>
            );
          })}

          {/* ROOM INFO OVERLAY */}
          {showRoomInfo && (
            <div className="room-info-badge" onClick={() => setActiveWindow('room_details')}>
              <div className="room-info-header">{currentRoom.name}</div>
              <div className="room-info-owner">Eigenaar: {currentRoom.owner}</div>
              <div style={{ fontSize: '0.6rem', color: '#ccc', marginTop: '5px' }}>Klik voor info</div>
            </div>
          )}
        </div>
        )}
      </main>

      {/* FLOATING CHAT AT THE BOTTOM */}
      <div className="floating-chat-container">
        <div className="hc-status-mini-floating">{isHC ? '👑 VIP MEMBER' : 'GEEN VIP'}</div>
        <div className="chat-area-v2" style={{ position: 'relative' }}>
          <div className="chat-mode-selector">
            <button className={`chat-mode-btn ${chatMode === 'whisper' ? 'active' : ''}`} onClick={() => setChatMode('whisper')}>WHISPER</button>
            <button className={`chat-mode-btn ${chatMode === 'say' ? 'active' : ''}`} onClick={() => setChatMode('say')}>SAY</button>
            <button className={`chat-mode-btn ${chatMode === 'shout' ? 'active' : ''}`} onClick={() => setChatMode('shout')}>SHOUT</button>
          </div>
          <div className="chat-bar-avatar" onClick={() => setActiveWindow('avatareditor')}>
            <img src={`https://www.habbo.nl/habbo-imaging/avatarimage?figure=${avatarFigure}&direction=2&head_direction=2&gesture=sml&size=m&img_format=png&headonly=1`} alt="Me" />
            <div className="my-badge-mini" title="HC Member" style={{ 
              position: 'absolute', 
              bottom: '-5px', 
              right: '-5px', 
              width: '20px', 
              height: '20px', 
              backgroundImage: 'url(https://images.habbo.com/c_images/album1584/HC1.png)',
              backgroundSize: 'contain',
              backgroundRepeat: 'no-repeat'
            }}></div>
          </div>
          <form 
            style={{ flex: 1, display: 'flex' }}
            onSubmit={e => { 
              e.preventDefault(); 
              if(chatInput) { 
                if (chatInput === '/clear') {
                  setRoomChats(prev => ({ ...prev, [currentRoom.id]: [] }));
                } else if (chatInput === '/test') {
                  // Geef alle meubels gratis voor testdoeleinden
                  const allMeubis = CATALOGUS.meubis.map(m => ({ ...m, instanceId: Date.now() + Math.random() }));
                  setInventory(prev => [...prev, ...allMeubis]);
                  addChatMessage("Systeem", "Test-modus geactiveerd: Je hebt alle meubels in je hand gekregen!");
                } else if (chatInput === '/pickall') {
                  if (currentRoom.id === 'my_room') {
                    setInventory(prev => [...prev, ...meubis]);
                    setMeubis([]);
                    addChatMessage("Systeem", "Alle meubels zijn opgepakt.");
                  } else {
                    addChatMessage("Systeem", "Dit kan alleen in je eigen kamer!");
                  }
                } else {
                  addChatMessage(playerName || "Jij", chatInput); 
                }
                setChatInput(""); 
              } 
            }}
          >
            <input 
              className="usdt-chat-input" 
              placeholder="Zeg iets..." 
              value={chatInput} 
              onChange={e => setChatInput(e.target.value)} 
            />
            <button type="submit" className="btn-chat-say">ZEG</button>
          </form>
        </div>
      </div>

      {/* DRAGGABLE-STYLE WINDOWS RENDERED AT TOP LEVEL FOR VISIBILITY */}
      {activeWindow && <div className="window-overlay" onClick={() => setActiveWindow(null)}></div>}
      
      {/* FRIEND BAR (MESSENGER) */}
      <div className="friend-bar-container">
        <div className="friend-bar-me">
          <img src={`https://www.habbo.nl/habbo-imaging/avatarimage?figure=${avatarFigure}&direction=2&head_direction=2&gesture=sml&size=m&img_format=png&headonly=1`} alt="Me" />
          <span>{playerName || 'Habbo'}: Online</span>
        </div>
        <div className="friend-list-mini">
          {friends.map(friend => (
            <div key={friend.name} className="friend-item-mini" title={friend.name} onClick={() => setSelectedFriend(friend)}>
              <img src={`https://www.habbo.nl/habbo-imaging/avatarimage?figure=${friend.figure}&direction=2&head_direction=2&gesture=sml&size=m&img_format=png&headonly=1`} alt={friend.name} />
              {friend.online && <div className="friend-status-dot"></div>}
            </div>
          ))}
        </div>
        <div className="friend-bar-actions" style={{ paddingLeft: '10px' }}>
          <button className="tool-btn-mini" onClick={() => setActiveWindow('navigator')}>
            <div className="icon-habbo-sprite icon-nav-mini"></div>
          </button>
        </div>
      </div>

      {activeWindow === 'navigator' && (
        <div className="classic-window navigator-v2">
          <div className="win-header-v3">
            <span>Room Navigator</span>
            <div className="close-btn-v3" onClick={() => setActiveWindow(null)}></div>
          </div>
          <div className="win-tabs">
            <div className="tab active">Publieke Kamers</div>
            <div className="tab">Mijn Kamers</div>
          </div>
          <div className="win-body room-list-v2">
            {ROOMS.map(room => (
              <div key={room.id} className={`room-item-v2 ${room.hc ? 'hc-room' : ''}`} onClick={() => joinRoom(room)}>
                <div className="room-icon-v2">{room.icon}</div>
                <div className="room-info">
                  <div className="room-name-row">
                    <span className="name">{room.name}</span>
                    <span className="user-count">👤 {room.users}</span>
                  </div>
                  <div className="room-owner">Eigenaar: {room.owner}</div>
                  <div className="room-desc">{room.description}</div>
                </div>
                <button className="btn-habbo-green" style={{ padding: '5px 15px', fontSize: '0.7rem' }}>GA</button>
              </div>
            ))}
          </div>
          </div>
        )}

        {activeWindow === 'catalogus' && (
          <div className="classic-window catalogus-v2">
          <div className="win-header-v3">
            <span>Shop</span>
            <div className="close-btn-v3" onClick={() => setActiveWindow(null)}></div>
          </div>
            <div className="win-tabs">
              <div className="tab active">Meubi</div>
              <div className="tab">Crypto</div>
              <div className="tab">Rares</div>
            </div>
            <div className="win-body cat-grid-v2">
              {CATALOGUS.meubis.map(item => {
                const roi = ((item.yield / item.price) * 100).toFixed(1);
                return (
                  <div key={item.id} className={`cat-item-v2 ${item.hc ? 'hc-item' : ''}`} onClick={() => buyMeubi(item)}>
                    <div className="item-icon-v2">
                      <img src={item.icon} alt={item.name} onError={(e) => { e.target.src = 'https://images.habbo.com/c_images/catalogue/icon_1.png'; }} />
                    </div>
                    <div className="item-meta">
                      <span className="name">{item.name}</span>
                      <div className="roi-badge" title="Return on Investment per cycle">
                        ROI: {roi}%
                      </div>
                      <div className="yield-info">
                        +{item.yield} USDT/3s
                      </div>
                      <div className="catalog-price-tag">{item.price}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeWindow === 'inventory' && (
          <div className="classic-window inventory-v2">
            <div className="win-header-v3">
              <span>Mijn Spullen</span>
              <div className="close-btn-v3" onClick={() => setActiveWindow(null)}></div>
            </div>
            <div className="inventory-tabs-v4">
              <div className={`inv-tab-v4 ${inventoryTab === 'meubi' ? 'active' : ''}`} onClick={() => setInventoryTab('meubi')}>Meubi</div>
              <div className={`inv-tab-v4 ${inventoryTab === 'badges' ? 'active' : ''}`} onClick={() => setInventoryTab('badges')}>Badges</div>
              <div className={`inv-tab-v4 ${inventoryTab === 'pets' ? 'active' : ''}`} onClick={() => setInventoryTab('pets')}>Huisdieren</div>
            </div>
            <div className="win-body inv-grid" style={{ borderTop: '2px solid #000' }}>
              {inventoryTab === 'meubi' && inventory.map(item => (
                <div key={item.instanceId} className="inv-item" onClick={() => placeMeubi(item)}>
                  <div className="icon">
                    {item.icon.startsWith('http') || item.icon.startsWith('/') ? (
                      <img src={item.icon} alt={item.name} style={{ width: '40px' }} />
                    ) : (
                      item.icon
                    )}
                  </div>
                  <div className="label">PLAATS</div>
                </div>
              ))}
              {inventoryTab === 'badges' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', padding: '10px' }}>
                  <img src="https://images.habbo.com/c_images/album1584/HC1.png" style={{ width: '40px' }} title="Habbo Club Badge" />
                  <img src="https://images.habbo.com/c_images/album1584/ADM.png" style={{ width: '40px' }} title="Administrator Badge" />
                  <img src="https://images.habbo.com/c_images/album1584/BR1.png" style={{ width: '40px' }} title="Bronze Room Badge" />
                </div>
              )}
              {inventoryTab === 'pets' && <p className="empty-msg">Je hebt nog geen huisdieren!</p>}
              {inventoryTab === 'meubi' && inventory.length === 0 && (
                <div className="empty-inventory">
                  <img src="https://images.habbo.com/habbo-web/america/nl/assets/images/teaser_baghead.6244c397.png" style={{ width: '80px', marginBottom: '10px' }} />
                  <p className="empty-msg">Je hand is leeg! Koop iets in de shop.</p>
                </div>
              )}
            </div>
          </div>
        )}

      {activeWindow === 'avatareditor' && (
        <div className="classic-window avatareditor-v2">
          <div className="win-header-v3">
            <span>Look Editor</span>
            <div className="close-btn-v3" onClick={() => setActiveWindow(null)}></div>
          </div>
          <div className="win-body avatar-editor-grid">
            {AVATAR_PRESETS.map(preset => (
              <div 
                key={preset.figure} 
                className={`avatar-preset-item ${avatarFigure === preset.figure ? 'active' : ''}`}
                onClick={() => setAvatarFigure(preset.figure)}
              >
                <img src={`https://www.habbo.nl/habbo-imaging/avatarimage?figure=${preset.figure}&direction=2&head_direction=2&gesture=sml&size=m&img_format=png&headonly=1`} alt={preset.name} />
                <span>{preset.name}</span>
              </div>
            ))}
          </div>
          <div className="win-footer-action">
            <button className="btn-habbo-green" style={{ width: '100%' }} onClick={() => setActiveWindow(null)}>KLAAR</button>
          </div>
        </div>
      )}

      {activeWindow === 'avatar_actions' && (
        <div className="avatar-actions-menu" style={{ 
          position: 'fixed', 
          left: '50%', 
          top: '50%', 
          transform: 'translate(-50%, -50%)', 
          zIndex: 100002,
          background: 'rgba(0,0,0,0.8)',
          padding: '10px',
          borderRadius: '8px',
          border: '2px solid #fff',
          display: 'flex',
          flexDirection: 'column',
          gap: '5px'
        }}>
          <div className="action-header" style={{ color: '#fff', fontSize: '0.8rem', padding: '5px', textAlign: 'center', fontWeight: 'bold' }}>MIJN ACTIES</div>
          <button className="btn-habbo-blue" style={{ fontSize: '0.7rem' }} onClick={() => { setAvatarAction('wav'); setTimeout(() => setAvatarAction('sml'), 2000); setActiveWindow(null); }}>Zwaaien</button>
          <button className="btn-habbo-blue" style={{ fontSize: '0.7rem' }} onClick={() => { setAvatarAction('sit'); setActiveWindow(null); }}>Zitten</button>
          <button className="btn-habbo-blue" style={{ fontSize: '0.7rem' }} onClick={() => { setAvatarAction('sml'); setActiveWindow(null); }}>Staan</button>
          <button className="btn-habbo-blue" style={{ fontSize: '0.7rem' }} onClick={() => { setAvatarAnim('dance'); setTimeout(() => setAvatarAnim(null), 5000); setActiveWindow(null); }}>Dansen</button>
          
          <div className="action-header" style={{ color: '#fff', fontSize: '0.6rem', padding: '5px', textAlign: 'center', opacity: 0.7 }}>GEBAREN</div>
          <div style={{ display: 'flex', gap: '5px', justifyContent: 'center', padding: '0 5px' }}>
            <button className="tool-btn-mini" style={{ width: '30px', height: '30px' }} title="Blij" onClick={() => setAvatarAction('sml')}>😊</button>
            <button className="tool-btn-mini" style={{ width: '30px', height: '30px' }} title="Verrast" onClick={() => setAvatarAction('spr')}>😮</button>
            <button className="tool-btn-mini" style={{ width: '30px', height: '30px' }} title="Boos" onClick={() => setAvatarAction('agr')}>😡</button>
          </div>

          <button className="btn-habbo-green" style={{ fontSize: '0.7rem', marginTop: '5px' }} onClick={() => { setTradingWith('Frank'); setActiveWindow(null); }}>Handelen</button>
          <button className="btn-habbo-red" style={{ fontSize: '0.7rem', marginTop: '5px' }} onClick={() => setActiveWindow(null)}>SLUITEN</button>
        </div>
      )}

      {messengerFriend && (
        <div className="classic-window messenger-v3" style={{ bottom: '60px', left: '20px', top: 'auto' }}>
          <div className="win-header-v3">
            <span>Messenger: {messengerFriend.name}</span>
            <div className="close-btn-v3" onClick={() => setMessengerFriend(null)}></div>
          </div>
          <div className="win-body messenger-body">
            <div className="messenger-chat-history">
              <div className="msg-received"><b>{messengerFriend.name}:</b> Hallo! Hoe gaat het?</div>
              <div className="msg-sent"><b>Jij:</b> Hey! Lekker aan het USDT Hotel-en.</div>
            </div>
            <div className="messenger-input-area">
              <input type="text" placeholder="Typ een bericht..." className="usdt-chat-input" style={{ border: '1px solid #ccc !important', background: '#fff !important' }} />
              <button className="btn-habbo-green" style={{ padding: '5px 10px', fontSize: '0.7rem' }}>VERZEND</button>
            </div>
          </div>
        </div>
      )}

      {habboAlert && (
        <>
          <div className="window-overlay" style={{ zIndex: 200004 }} onClick={() => setHabboAlert(null)}></div>
          <div className="habbo-alert-v3">
            <h3>{habboAlert.title}</h3>
            <p>{habboAlert.message}</p>
            <button className="btn-habbo-green" style={{ width: '100%' }} onClick={() => setHabboAlert(null)}>OK</button>
          </div>
        </>
      )}

      {activeWindow === 'room_settings' && (
        <div className="classic-window room-settings-v3" style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
          <div className="win-header-v3">
            <span>Kamerinstellingen</span>
            <div className="close-btn-v3" onClick={() => setActiveWindow(null)}></div>
          </div>
          <div className="win-body">
            <div className="settings-row">
              <span className="settings-label">Kamer Naam:</span>
              <span>{currentRoom.name}</span>
            </div>
            <div className="settings-row">
              <span className="settings-label">Toegang:</span>
              <span>Iedereen</span>
            </div>
            <div className="settings-row">
              <span className="settings-label">Huisdieren:</span>
              <button className="btn-habbo-blue" style={{ margin: 0, padding: '5px 10px', fontSize: '0.6rem' }}>Toestaan</button>
            </div>
          </div>
          <div className="win-footer-action">
            <button className="btn-habbo-green" style={{ width: '100%' }} onClick={() => setActiveWindow(null)}>OPSLAAN</button>
          </div>
        </div>
      )}

      {activeWindow === 'room_details' && (
        <div className="room-details-v4">
          <div className="details-header-v4">
            <span>Kamer Informatie</span>
            <div className="close-btn-v3" onClick={() => setActiveWindow(null)}></div>
          </div>
          <div className="details-body-v4">
            <div className="details-row-v4">
              <div className="details-label-v4">Naam:</div>
              <div className="details-value-v4">{currentRoom.name}</div>
            </div>
            <div className="details-row-v4">
              <div className="details-label-v4">Eigenaar:</div>
              <div className="details-value-v4">{currentRoom.owner}</div>
            </div>
            <div className="details-row-v4">
              <div className="details-label-v4">Bezoekers:</div>
              <div className="details-value-v4">{currentRoom.users} Habbo's</div>
            </div>
            <div className="details-row-v4">
              <div className="details-label-v4">Beschrijving:</div>
              <div className="details-value-v4">{currentRoom.description}</div>
            </div>
            <div className="details-row-v4">
              <div className="details-label-v4">Score:</div>
              <div className="details-value-v4">⭐⭐⭐⭐⭐ (128 votes)</div>
            </div>
            <div style={{ display: 'flex', gap: '5px', marginTop: '15px' }}>
              <button className="btn-habbo-green" style={{ flex: 1 }} onClick={() => addNotification('Favoriet', 'Deze kamer is opgeslagen!')}>FAVORIET</button>
              <button className="btn-habbo-blue" style={{ flex: 1 }} onClick={() => addNotification('Room Like', 'Je hebt de kamer geliked!')}>LIKE</button>
            </div>
          </div>
        </div>
      )}

      {tradingWith && (
        <div className="trading-window-v4">
          <div className="win-header-v3">
            <span>Handelen met {tradingWith}</span>
            <div className="close-btn-v3" onClick={() => setTradingWith(null)}></div>
          </div>
          <div className="trading-body">
            <div className="trading-side">
              <div className="trading-header">JIJ</div>
              <div className="trading-slots">
                <div className="trading-slot"></div>
                <div className="trading-slot"></div>
                <div className="trading-slot"></div>
              </div>
            </div>
            <div className="trading-side">
              <div className="trading-header">{tradingWith}</div>
              <div className="trading-slots">
                <div className="trading-slot"></div>
                <div className="trading-slot"></div>
                <div className="trading-slot"></div>
              </div>
            </div>
          </div>
          <div className="trading-footer">
            <div style={{ fontSize: '0.7rem', color: '#666' }}>Wachten op aanbod...</div>
            <button className="btn-habbo-green" onClick={() => { addNotification('Trade', 'Aanbod geaccepteerd!'); setTradingWith(null); }}>ACCEPTEER</button>
          </div>
        </div>
      )}

      {questActive && (
        <div className="quest-toast-v4" onClick={() => setQuestActive(false)}>
          <img src="https://images.habbo.com/c_images/catalogue/icon_1.png" style={{ width: '30px' }} alt="Quest" />
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '0.75rem', color: '#004a95' }}>Nieuwe Quest!</div>
            <div style={{ fontSize: '0.65rem' }}>Verzamel 10 Duckets in de lobby.</div>
          </div>
        </div>
      )}

      {selectedFriend && (
        <>
          <div className="window-overlay" onClick={() => setSelectedFriend(null)}></div>
          <div className="profile-card-v3">
            <div className="profile-header-v3">
              <div className="profile-avatar-v3">
                <img src={`https://www.habbo.nl/habbo-imaging/avatarimage?figure=${selectedFriend.figure}&direction=2&head_direction=2&gesture=sml&size=m&img_format=png&headonly=1`} alt={selectedFriend.name} />
              </div>
              <div className="profile-info-v3">
                <h3>{selectedFriend.name}</h3>
                <div className="profile-status-v4">
                  <div className={`status-dot-v4 ${selectedFriend.online ? 'online' : ''}`}></div>
                  {selectedFriend.online ? 'Online' : 'Offline'}
                </div>
                <div className="profile-motto-v3">"Ik hou van USDT Hotel!"</div>
                <div className="profile-badges" style={{ display: 'flex', gap: '5px', marginTop: '10px' }}>
                  <img src="https://images.habbo.com/c_images/album1584/HC1.png" title="Habbo Club" style={{ width: '30px' }} />
                  {selectedFriend.name === 'Frank' && <img src="https://images.habbo.com/c_images/album1584/ADM.png" title="Hotel Manager" style={{ width: '30px' }} /> }
                </div>
              </div>
            </div>
            <div className="profile-actions-v3">
              <button className="btn-habbo-green" style={{ fontSize: '0.7rem', padding: '10px', width: '100%' }} onClick={() => { setMessengerFriend(selectedFriend); setSelectedFriend(null); }}>STUUR BERICHT</button>
              <button className="btn-habbo-blue" style={{ marginTop: '5px', fontSize: '0.7rem', padding: '10px', width: '100%' }} onClick={() => setSelectedFriend(null)}>SLUITEN</button>
            </div>
        </div>
        </>
      )}

      {purseOpen && (
        <>
          <div className="purse-dropdown-v4">
            <div className="purse-header-v4">
              <span>Mijn Portemonnee</span>
              <div className="close-btn-v3" onClick={() => setPurseOpen(false)} style={{ transform: 'scale(0.7)' }}></div>
            </div>
            <div className="purse-body-v4">
              <div className="purse-row-v4">
                <div className="currency-info">
                  <CreditsIcon style={{ marginRight: '10px' }} />
                  <span>Credits</span>
                </div>
                <div className="currency-value">{Math.floor(credits)}</div>
              </div>
              <div className="purse-row-v4">
                <div className="currency-info">
                  <DucketIcon style={{ marginRight: '10px' }} />
                  <span>Duckets</span>
                </div>
                <div className="currency-value">{Math.floor(duckets)}</div>
              </div>
              <div className="purse-row-v4">
                <div className="currency-info">
                  <DiamondIcon style={{ marginRight: '10px' }} />
                  <span>Diamonds</span>
                </div>
                <div className="currency-value">{Math.floor(diamonds)}</div>
              </div>
              <div className="purse-row-v4" style={{ background: isHC ? '#fff8e1' : '#fff' }}>
                <div className="currency-info">
                  <HcIcon style={{ marginRight: '10px' }} />
                  <span>VIP Status</span>
                </div>
                <div className="currency-value" style={{ color: isHC ? '#d4af37' : '#999' }}>{isHC ? 'Actief' : 'Geen'}</div>
              </div>
              <button className="btn-habbo-green" style={{ width: '100%', marginTop: '10px' }} onClick={() => { setPurseOpen(false); setActiveWindow('catalogus'); }}>KOOP MEER</button>
            </div>
          </div>
        </>
      )}

      <div className="habbo-toast-container">
        {notifications.map(n => (
          <div key={n.id} className="habbo-toast-v4" onClick={() => setNotifications(prev => prev.filter(notif => notif.id !== n.id))}>
            <div className="habbo-toast-content">
              <div className="habbo-toast-title">{n.title}</div>
              <div className="habbo-toast-text">{n.text}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
