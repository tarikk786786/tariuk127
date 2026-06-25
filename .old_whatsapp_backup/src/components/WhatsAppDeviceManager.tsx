import { useState, useEffect } from 'react';
import { Smartphone, QrCode, Power, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface DeviceStatus {
  status: string;
  qrCode: string | null;
  error: string | null;
}

export default function WhatsAppDeviceManager({ token }: { token: string }) {
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus>({
    status: 'UNKNOWN',
    qrCode: null,
    error: null
  });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/status', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setDeviceStatus(data);
      }
    } catch (e) {
      console.error("Error fetching status", e);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    setActionLoading(true);
    try {
      await fetch('/api/connect', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchStatus();
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDisconnect = async () => {
    setActionLoading(true);
    try {
      await fetch('/api/disconnect', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchStatus();
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  const isConnected = deviceStatus.status === 'CONNECTED' || deviceStatus.status === 'inChat' || deviceStatus.status === 'isLogged';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel rounded-2xl p-6 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-32 bg-blue-500/5 rounded-full blur-3xl -z-10" />
      
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${isConnected ? 'bg-emerald-500/10 text-emerald-400' : 'bg-blue-500/10 text-blue-400'}`}>
              <Smartphone size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-zinc-100">WhatsApp Device Link</h2>
              <p className="text-sm text-zinc-400 mt-0.5">Manage your WhatsApp web connection</p>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4">
            <span className="text-sm text-zinc-400 font-medium">Status:</span>
            {loading ? (
              <span className="flex items-center gap-1.5 text-zinc-400 text-sm font-semibold">
                <RefreshCw size={14} className="animate-spin" /> Checking...
              </span>
            ) : isConnected ? (
              <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-bold tracking-wide">
                <CheckCircle2 size={14} /> CONNECTED
              </span>
            ) : (
              <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full text-xs font-bold tracking-wide uppercase">
                <AlertCircle size={14} /> {deviceStatus.status === 'UNKNOWN' ? 'DISCONNECTED' : deviceStatus.status}
              </span>
            )}
          </div>

          <div className="pt-4 flex flex-wrap gap-3">
            {!isConnected && (
              <button 
                onClick={handleConnect}
                disabled={actionLoading || !!deviceStatus.qrCode}
                className="btn-primary bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20 border-blue-500/50 px-5"
              >
                {actionLoading ? <RefreshCw size={18} className="animate-spin" /> : <QrCode size={18} />}
                Add Device (Generate QR)
              </button>
            )}
            
            {(isConnected || deviceStatus.qrCode) && (
              <button 
                onClick={handleDisconnect}
                disabled={actionLoading}
                className="btn-secondary bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/20 px-5"
              >
                {actionLoading ? <RefreshCw size={18} className="animate-spin" /> : <Power size={18} />}
                Remove Device (Disconnect)
              </button>
            )}
          </div>
        </div>

        {/* QR Code Section */}
        {!isConnected && deviceStatus.qrCode && (
          <div className="bg-white p-4 rounded-2xl shadow-xl flex flex-col items-center justify-center min-w-[240px]">
            <img 
              src={deviceStatus.qrCode} 
              alt="WhatsApp QR Code" 
              className="w-48 h-48 object-contain"
            />
            <p className="text-zinc-600 text-xs font-bold mt-3 text-center uppercase tracking-wider">
              Scan with WhatsApp
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
