import { useState, useEffect } from 'react';
import { Phone, CheckCircle, AlertTriangle, RefreshCw, Smartphone, QrCode } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Rules() {
  const [wsStatus, setWsStatus] = useState<'DISCONNECTED' | 'QR_CODE' | 'CONNECTING' | 'CONNECTED'>('DISCONNECTED');
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [backendUrl] = useState(localStorage.getItem('WP_BOT_BACKEND_URL') || '');

  const getApiUrl = (path: string) => {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return `http://localhost:3001${path}`;
    }
    return path;
  };

  // Poll WhatsApp Status
  useEffect(() => {
    let interval: any;
    const checkStatus = () => {
      fetch(getApiUrl('/api/status'))
        .then(res => res.json())
        .then(data => {
          setWsStatus(data.status);
          setQrCode(data.qrCode);
          setConnectionError(data.error || null);
          setLoading(false);
        })
        .catch(err => {
          console.error("Status check failed:", err);
          setConnectionError("Cannot reach backend server");
          setWsStatus('DISCONNECTED');
          setLoading(false);
        });
    };

    checkStatus();
    interval = setInterval(checkStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  const connectWhatsApp = async () => {
    setWsStatus('CONNECTING');
    setConnectionError(null);
    try {
      await fetch(getApiUrl('/api/connect'), { method: 'POST' });
    } catch (err: any) {
      setConnectionError("Failed to start WhatsApp bot");
      setWsStatus('DISCONNECTED');
    }
  };

  const disconnectWhatsApp = async () => {
    setWsStatus('CONNECTING');
    setConnectionError(null);
    try {
      await fetch(getApiUrl('/api/disconnect'), { method: 'POST' });
    } catch (err: any) {
      setConnectionError("Failed to disconnect WhatsApp bot");
    }
  };

  const getStatusDisplay = () => {
    if (loading) return { text: "Waking up Server...", color: "text-zinc-400", bg: "bg-zinc-800", border: "border-zinc-700", icon: <RefreshCw className="animate-spin text-zinc-400" size={24} /> };
    switch (wsStatus) {
      case 'CONNECTED':
        return { text: "Bot Active", color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", icon: <CheckCircle className="text-emerald-400" size={24} /> };
      case 'CONNECTING':
      case 'QR_CODE':
        return { text: "Connecting...", color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20", icon: <RefreshCw className="animate-spin text-amber-400" size={24} /> };
      case 'DISCONNECTED':
      default:
        return { text: "Disconnected", color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20", icon: <AlertTriangle className="text-red-400" size={24} /> };
    }
  };

  const statusInfo = getStatusDisplay();

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-800/50 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 flex items-center gap-3">
            <Phone className="text-blue-500" size={28} />
            WhatsApp Bot Settings
          </h1>
          <p className="text-zinc-500 mt-1 text-sm">Manage your autonomous WhatsApp responder connection and device linking.</p>
        </div>
      </div>

      <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div variants={item} className="glass-panel p-6 rounded-2xl space-y-6">
          <div className="flex items-center gap-3 border-b border-zinc-800/50 pb-4">
            <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-xl"><Smartphone size={20} /></div>
            <h2 className="text-lg font-semibold text-zinc-100">Connection Status</h2>
          </div>

          <div className="flex flex-col items-center justify-center space-y-5 py-6">
            <div className={`p-5 rounded-2xl border ${statusInfo.bg} ${statusInfo.border} shadow-inner`}>
              {statusInfo.icon}
            </div>
            
            <div className="text-center space-y-2">
              <h3 className={`text-xl font-bold ${statusInfo.color}`}>{statusInfo.text}</h3>
              <p className="text-sm text-zinc-500 max-w-[250px] mx-auto">
                {wsStatus === 'CONNECTED' ? 'The bot is actively processing incoming messages.' : 
                 wsStatus === 'DISCONNECTED' ? 'The bot is currently offline and not responding.' :
                 'Waiting for connection to be established.'}
              </p>
            </div>

            <AnimatePresence>
              {connectionError && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: 'auto' }} 
                  exit={{ opacity: 0, height: 0 }}
                  className="w-full"
                >
                  <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 px-4 py-3 rounded-xl text-center">
                    {connectionError}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {wsStatus === 'DISCONNECTED' && (
              <button 
                onClick={connectWhatsApp}
                className="mt-4 btn-primary bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20 w-full font-semibold text-white py-3.5"
              >
                Start WhatsApp Bot
              </button>
            )}
            
            {wsStatus === 'CONNECTED' && (
              <button 
                onClick={disconnectWhatsApp}
                className="mt-4 btn-secondary w-full py-3.5 border-red-500/20 text-red-400 hover:bg-red-500/10 hover:border-red-500/30 font-semibold"
              >
                Remove Device (Disconnect)
              </button>
            )}
          </div>
        </motion.div>

        <motion.div variants={item} className="glass-panel p-6 rounded-2xl space-y-6">
          <div className="flex items-center gap-3 border-b border-zinc-800/50 pb-4">
            <div className="p-2.5 bg-purple-500/10 text-purple-400 rounded-xl"><QrCode size={20} /></div>
            <h2 className="text-lg font-semibold text-zinc-100">Device Linking</h2>
          </div>

          <div className="flex flex-col items-center justify-center py-6 h-full min-h-[250px]">
            <AnimatePresence mode="wait">
              {wsStatus === 'QR_CODE' && qrCode ? (
                <motion.div 
                  key="qr"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="space-y-6 flex flex-col items-center w-full"
                >
                  <div className="bg-white p-4 rounded-3xl flex justify-center items-center shadow-[0_0_40px_rgba(255,255,255,0.1)] border border-zinc-200">
                    <img src={qrCode} alt="WhatsApp QR Code" className="w-56 h-56 object-contain" />
                  </div>
                  <div className="text-center space-y-1">
                    <p className="text-zinc-300 font-medium text-sm">Scan with WhatsApp to link device</p>
                    <p className="text-xs text-zinc-500">Settings &gt; Linked Devices &gt; Link a Device</p>
                  </div>
                </motion.div>
              ) : wsStatus === 'CONNECTED' ? (
                <motion.div 
                  key="connected"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="space-y-4 flex flex-col items-center text-center"
                >
                  <div className="w-24 h-24 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 mb-2">
                    <CheckCircle className="text-emerald-500" size={48} />
                  </div>
                  <h3 className="text-xl font-bold text-zinc-100">Linked Successfully</h3>
                  <p className="text-sm text-zinc-400 max-w-[250px]">The bot is actively listening for messages on the linked WhatsApp account.</p>
                </motion.div>
              ) : (
                <motion.div 
                  key="disconnected"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="text-center space-y-4"
                >
                  <div className="w-24 h-24 rounded-full bg-zinc-900 flex items-center justify-center border border-zinc-800 mb-2 mx-auto">
                    <QrCode className="text-zinc-600" size={40} />
                  </div>
                  <h3 className="text-xl font-bold text-zinc-500">No QR Code Available</h3>
                  <p className="text-sm text-zinc-600 max-w-[250px] mx-auto">Start the bot from the connection panel to generate a linking code.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
