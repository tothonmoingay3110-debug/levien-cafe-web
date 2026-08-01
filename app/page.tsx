'use client';
export const dynamic = 'force-dynamic';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function CustomerPage() {
  const [cart, setCart] = useState<any[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderType, setOrderType] = useState('PICKUP');
  const [address, setAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addToCart = (product: any, sauce?: string) => {
    const item = { ...product, selectedSauce: sauce || null, cartId: Date.now() };
    setCart([...cart, item]);
  };

  const removeFromCart = (cartId: number) => {
    setCart(cart.filter(item => item.cartId !== cartId));
  };

  const totalAmount = cart.reduce((sum, item) => sum + Number(item.price), 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return alert('Giỏ hàng trống!');
    setIsSubmitting(true);

    const orderCode = `LV-${Math.floor(1000 + Math.random() * 9000)}`;

    const { data: order, error } = await supabase.from('orders').insert([{
      order_code: orderCode,
      customer_name: customerName,
      customer_phone: customerPhone,
      order_type: orderType,
      delivery_address: orderType === 'DELIVERY' ? address : 'PICKUP AT STORE',
      total_amount: totalAmount,
      status: 'NEW'
    }]).select().single();

    if (error) {
      alert('Có lỗi xảy ra, vui lòng thử lại!');
      setIsSubmitting(false);
      return;
    }

    const orderItems = cart.map(item => ({
      order_id: order.id,
      product_id: item.id,
      item_name: item.name,
      quantity: 1,
      selected_options: item.selectedSauce ? [{ sauce: item.selectedSauce }] : [],
      unit_price: item.price
    }));

    await supabase.from('order_items').insert(orderItems);

    alert(`🎉 Đặt hàng thành công! Mã đơn của bạn là: ${orderCode}`);
    setCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-40 bg-levien-charcoal/95 border-b border-gray-800 px-6 py-4 flex justify-between items-center backdrop-blur">
        <h1 className="font-heading text-2xl text-levien-green">LEVIEN CAFE</h1>
        <a href="#cart" className="bg-levien-green hover:bg-emerald-700 px-4 py-2 rounded-full font-bold text-sm transition">
          🛒 Giỏ hàng ({cart.length})
        </a>
      </header>

      <section className="text-center py-16 px-4 bg-gradient-to-b from-levien-charcoal via-levien-dark to-levien-charcoal">
        <h2 className="font-heading text-4xl md:text-6xl text-white mb-4">LEVIEN CAFE</h2>
        <p className="text-gray-300 max-w-xl mx-auto text-lg mb-6">Tastes like home, energizes your day.</p>
        <span className="inline-block bg-emerald-950 text-levien-green border border-levien-green/40 px-4 py-1.5 rounded-full text-xs font-bold">
          📍 Philadelphia, PA • Open Daily
        </span>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-10">
        <h3 className="font-heading text-3xl text-levien-green mb-2 text-center">Crispy Chicken Wings</h3>
        <p className="text-gray-400 text-center mb-8 text-sm">Thưởng thức 4 vị sốt độc quyền từ LEVIEN CAFE</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { name: 'Soy Garlic', desc: 'Sốt tỏi đậu đậm đà truyền thống' },
            { name: 'Spicy K', desc: 'Sốt cay Hàn Quốc bùng nổ vị giác' },
            { name: 'Signature Garlic Glaze', desc: 'Sốt tỏi phi thơm lừng độc quyền' },
            { name: 'Golden Cheese', desc: 'Bột phô mai vàng giòn béo ngậy' },
          ].map((sauce, idx) => (
            <div key={idx} className="bg-levien-dark border border-gray-800 rounded-xl p-5 hover:border-levien-green/50 transition flex flex-col justify-between">
              <div>
                <div className="w-full h-36 bg-gray-800/80 rounded-lg mb-4 flex items-center justify-center text-xs text-gray-500 font-bold uppercase tracking-wider">
                  {sauce.name}
                </div>
                <h4 className="font-bold text-lg text-white mb-1">{sauce.name}</h4>
                <p className="text-xs text-gray-400">{sauce.desc}</p>
              </div>
              <div className="mt-6 flex justify-between items-center">
                <span className="text-levien-green font-bold text-lg">$13.99</span>
                <button 
                  onClick={() => addToCart({ id: `wing-${idx}`, name: `Chicken Wings (${sauce.name})`, price: 13.99 }, sauce.name)}
                  className="bg-levien-green hover:bg-emerald-600 text-white text-xs px-3 py-2 rounded-lg font-bold"
                >
                  + Thêm món
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="cart" className="max-w-2xl mx-auto px-4 py-12 mt-10 border-t border-gray-800">
        <h3 className="font-heading text-2xl text-levien-green mb-6 text-center">Đơn Hàng Của Bạn</h3>

        {cart.length === 0 ? (
          <p className="text-center text-gray-500 text-sm py-8">Chưa có món nào trong giỏ hàng.</p>
        ) : (
          <div className="bg-levien-dark p-6 rounded-xl border border-gray-800 mb-8">
            <div className="divide-y divide-gray-800 mb-6">
              {cart.map((item) => (
                <div key={item.cartId} className="py-3 flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-sm">{item.name}</p>
                    {item.selectedSauce && <span className="text-xs text-levien-green">Sốt: {item.selectedSauce}</span>}
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-sm">${item.price}</span>
                    <button onClick={() => removeFromCart(item.cartId)} className="text-red-400 hover:text-red-300 text-xs font-bold">Xóa</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-gray-800 text-lg font-bold">
              <span>Tổng Tiền:</span>
              <span className="text-levien-green">${totalAmount.toFixed(2)}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleCheckout} className="bg-levien-dark p-6 rounded-xl border border-gray-800 space-y-4">
          <h4 className="font-bold text-lg mb-2">Thông Tin Giao Hàng / Nhận Hàng</h4>
          
          <div>
            <label className="text-xs text-gray-400 block mb-1">Tên của bạn</label>
            <input required type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Nhập họ tên" className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-sm focus:border-levien-green outline-none" />
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-1">Số điện thoại</label>
            <input required type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="(267) xxx-xxxx" className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-sm focus:border-levien-green outline-none" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setOrderType('PICKUP')} className={`p-2.5 text-xs font-bold rounded-lg border ${orderType === 'PICKUP' ? 'bg-levien-green border-levien-green text-white' : 'border-gray-700 text-gray-400'}`}>
              🏬 Đến lấy (Pickup)
            </button>
            <button type="button" onClick={() => setOrderType('DELIVERY')} className={`p-2.5 text-xs font-bold rounded-lg border ${orderType === 'DELIVERY' ? 'bg-levien-green border-levien-green text-white' : 'border-gray-700 text-gray-400'}`}>
              🛵 Giao hàng (Delivery)
            </button>
          </div>

          {orderType === 'DELIVERY' && (
            <div>
              <label className="text-xs text-gray-400 block mb-1">Địa chỉ nhận hàng tại Philly</label>
              <textarea required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Địa chỉ chi tiết..." className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-sm focus:border-levien-green outline-none h-20" />
            </div>
          )}

          <button disabled={isSubmitting || cart.length === 0} type="submit" className="w-full bg-levien-green hover:bg-emerald-600 disabled:opacity-50 text-white font-bold py-3.5 rounded-lg transition text-sm">
            {isSubmitting ? 'Đang gửi đơn...' : 'Xác Nhận Đặt Hàng'}
          </button>
        </form>
      </section>
    </div>
  );
}
