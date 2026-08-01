'use client';
export const dynamic = 'force-dynamic';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    fetchOrders();

    const channel = supabase
      .channel('realtime_orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
        playNotificationSound();
        setOrders((prev) => [payload.new, ...prev]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const playNotificationSound = () => {
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.play();
    } catch (e) {
      console.log('Audio blocked');
    }
  };

  const fetchOrders = async () => {
    const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (data) setOrders(data);
  };

  const updateStatus = async (id: string, newStatus: string) => {
    await supabase.from('orders').update({ status: newStatus }).eq('id', id);
    fetchOrders();
  };

  return (
    <div className="p-6 min-h-screen bg-levien-charcoal font-body text-white">
      <div className="flex justify-between items-center mb-8 border-b border-gray-800 pb-4">
        <div>
          <h1 className="font-heading text-3xl text-levien-green">LEVIEN CAFE - Order Dashboard</h1>
          <p className="text-xs text-gray-400 mt-1">Màn hình thu ngân • Nhận đơn Real-time</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {orders.map((order) => (
          <div key={order.id} className="bg-levien-dark border-2 border-levien-green/40 p-5 rounded-xl shadow-lg relative">
            <div className="flex justify-between items-center mb-3">
              <span className="font-bold text-lg text-levien-green">#{order.order_code}</span>
              <span className={`px-2.5 py-1 text-xs rounded-full font-bold ${
                order.status === 'NEW' ? 'bg-red-500 text-white animate-pulse' :
                order.status === 'PREPARING' ? 'bg-yellow-500 text-black' :
                order.status === 'READY' ? 'bg-blue-500 text-white' : 'bg-gray-700 text-gray-300'
              }`}>
                {order.status}
              </span>
            </div>

            <div className="text-sm space-y-1 mb-4">
              <p className="font-bold text-white">{order.customer_name} • <span className="text-levien-green">{order.customer_phone}</span></p>
              <p className="text-xs text-gray-400">{order.delivery_address}</p>
            </div>

            <div className="border-t border-b border-gray-800 py-3 my-3 text-right">
              <span className="text-xs text-gray-400 block">Tổng tiền đơn</span>
              <span className="font-bold text-xl text-emerald-400">${order.total_amount}</span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2">
              <button onClick={() => updateStatus(order.id, 'PREPARING')} className="bg-yellow-600 hover:bg-yellow-500 text-white text-xs py-2 rounded font-bold">
                Chế biến
              </button>
              <button onClick={() => updateStatus(order.id, 'READY')} className="bg-blue-600 hover:bg-blue-500 text-white text-xs py-2 rounded font-bold">
                Xong món
              </button>
              <button onClick={() => updateStatus(order.id, 'COMPLETED')} className="bg-levien-green hover:bg-emerald-600 text-white text-xs py-2 rounded font-bold">
                Hoàn thành
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
