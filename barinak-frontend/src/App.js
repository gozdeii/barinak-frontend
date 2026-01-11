import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import './App.css';

// --- 1. ANASAYFA ---
function Home() {
  const [animals, setAnimals] = useState([]);

  useEffect(() => {
    axios.get('https://barinak-backend-gozde.onrender.com/api/animals')
      .then(res => setAnimals(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="container">
      {animals.map(animal => (
        <div key={animal.id} className="card">
          <img src={animal.resim_url} alt={animal.isim} />
          <div className="card-body">
            <h3>{animal.isim}</h3>
            <p>{animal.tur} • {animal.yas}</p>
            <p style={{color: animal.durum === 'Sahiplendirildi' ? 'red' : 'green'}}>
                {animal.durum === 'Sahiplendirildi' ? '🏠 Yuva Buldu' : '❤️ Yuva Arıyor'}
            </p>
            {animal.durum !== 'Sahiplendirildi' && (
              <Link to={`/basvuru/${animal.id}`} className="btn">Sahiplen</Link>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// --- 2. GİRİŞ SAYFASI ---
function Login({ setUser }) {
  const [email, setEmail] = useState('');
  const [sifre, setSifre] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
        const res = await axios.post('https://barinak-backend-gozde.onrender.com/api/login', { email, sifre });
        if (res.data.success) {
            setUser(res.data.user);
            navigate(res.data.user.rol === 'admin' ? '/admin' : '/');
        } else {
            alert("Hatalı Bilgi!");
        }
    } catch (err) { alert("Sunucu hatası!"); }
  };

  return (
    <div className="form-box">
      <h2>Giriş Yap</h2>
      <form onSubmit={handleLogin}>
        <input placeholder="Email" onChange={e => setEmail(e.target.value)} />
        <input type="password" placeholder="Şifre" onChange={e => setSifre(e.target.value)} />
        <button className="btn">Giriş</button>
      </form>
      <p style={{marginTop:'10px'}}>
        Hesabın yok mu? <Link to="/register" style={{color:'var(--ana-pembe)'}}>Kayıt Ol</Link>
      </p>
    </div>
  );
}

// --- 3. KAYIT OL SAYFASI ---
function Register() {
  const [form, setForm] = useState({ ad_soyad: '', email: '', sifre: '' });
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
        await axios.post('https://barinak-backend-gozde.onrender.com/api/register', form);
        alert("Kayıt Başarılı! Şimdi giriş yapabilirsin.");
        navigate('/login');
    } catch (error) {
        alert("Kayıt olunamadı. Email kullanılıyor olabilir.");
    }
  };

  return (
    <div className="form-box">
      <h2>Aramıza Katıl 🐾</h2>
      <form onSubmit={handleRegister}>
        <input placeholder="Ad Soyad" onChange={e => setForm({...form, ad_soyad: e.target.value})} required />
        <input type="email" placeholder="Email" onChange={e => setForm({...form, email: e.target.value})} required />
        <input type="password" placeholder="Şifre" onChange={e => setForm({...form, sifre: e.target.value})} required />
        <button className="btn">Kayıt Ol</button>
      </form>
      <p style={{marginTop:'10px'}}>
        Zaten üye misin? <Link to="/login" style={{color:'var(--ana-pembe)'}}>Giriş Yap</Link>
      </p>
    </div>
  );
}

// --- 4. BAŞVURU SAYFASI ---
function Basvuru({ user }) {
  const { id } = useParams();
  const [not, setNot] = useState('');
  const navigate = useNavigate();

  const handleBasvuru = async (e) => {
    e.preventDefault();
    if (!user) return alert("Önce giriş yapmalısın!");

    await axios.post('https://barinak-backend-gozde.onrender.com/api/apply', {
        user_id: user.id,
        animal_id: id,
        basvuru_metni: not
    });
    alert("Başvurun alındı! 🐾");
    navigate('/');
  };

  if (!user) return <div className="form-box"><h2>Lütfen önce giriş yapın.</h2></div>;

  return (
    <div className="form-box">
      <h2>Sahiplenme Başvurusu</h2>
      <form onSubmit={handleBasvuru}>
        <textarea placeholder="Neden sahiplenmek istiyorsun?" onChange={e => setNot(e.target.value)} required></textarea>
        <button className="btn">Başvuruyu Gönder</button>
      </form>
    </div>
  );
}

// --- 5. ADMİN PANELİ (TAM VE DÜZELTİLMİŞ) ---
function Admin() {
  const [basvurular, setBasvurular] = useState([]);
  const [hayvanlar, setHayvanlar] = useState([]);
  
  const [form, setForm] = useState({ isim: '', tur: 'Kedi', yas: '', resim_url: '', aciklama: '' });
  const [duzenlemeModu, setDuzenlemeModu] = useState(null);

  const verileriGetir = () => {
    axios.get('https://barinak-backend-gozde.onrender.com/api/applications').then(res => setBasvurular(res.data));
    axios.get('https://barinak-backend-gozde.onrender.com/api/animals').then(res => setHayvanlar(res.data));
  };

  useEffect(() => {
    verileriGetir();
  }, []);

  const handleKaydet = async (e) => {
    e.preventDefault();
    try {
        if (duzenlemeModu) {
            await axios.put(`https://barinak-backend-gozde.onrender.com/api/animals/${duzenlemeModu}`, form);
            alert("Bilgiler güncellendi! ✅");
        } else {
            await axios.post('https://barinak-backend-gozde.onrender.com/api/add-animal', form);
            alert("Yeni dostumuz eklendi! 🐶");
        }
        setForm({ isim: '', tur: 'Kedi', yas: '', resim_url: '', aciklama: '' });
        setDuzenlemeModu(null);
        verileriGetir();
    } catch (err) { alert("Bir hata oluştu."); }
  };

  const handleDuzenle = (hayvan) => {
    setDuzenlemeModu(hayvan.id);
    setForm({ 
        isim: hayvan.isim, 
        tur: hayvan.tur, 
        yas: hayvan.yas, 
        resim_url: hayvan.resim_url, 
        aciklama: hayvan.aciklama 
    });
    window.scrollTo(0, 0);
  };

  const handleSil = async (id) => {
    if(!window.confirm("Bu hayvanı silmek istediğine emin misin?")) return;
    try {
        await axios.delete(`https://barinak-backend-gozde.onrender.com/api/animals/${id}`);
        verileriGetir();
    } catch (err) { alert("Silinemedi."); }
  };

  const iptalEt = () => {
      setDuzenlemeModu(null);
      setForm({ isim: '', tur: 'Kedi', yas: '', resim_url: '', aciklama: '' });
  };

  const durumGuncelle = async (id, yeniDurum, email, hayvanIsim) => {
    if(!window.confirm(`"${yeniDurum}" olarak işaretlensin mi?`)) return;
    try {
        await axios.post('https://barinak-backend-gozde.onrender.com/api/update-status', { id, durum: yeniDurum, email, hayvan_isim: hayvanIsim });
        verileriGetir();
    } catch (err) { alert("Hata."); }
  };

  return (
    <div className="container" style={{display:'block'}}>
      
      {/* --- A) FORM --- */}
      <div className="form-box" style={{maxWidth:'600px', marginBottom:'40px', border: duzenlemeModu ? '2px solid orange' : '1px solid #ddd'}}>
        <h3 style={{color: duzenlemeModu ? 'orange' : 'var(--ana-pembe)'}}>
            {duzenlemeModu ? '✏️ Hayvanı Düzenle' : '+ Yeni Hayvan Ekle'}
        </h3>
        <form onSubmit={handleKaydet}>
          <input placeholder="İsim" value={form.isim} onChange={e => setForm({...form, isim: e.target.value})} required />
          <div style={{display:'flex', gap:'10px'}}>
            <select value={form.tur} onChange={e => setForm({...form, tur: e.target.value})}>
                <option>Kedi</option><option>Köpek</option><option>Kuş</option>
            </select>
            <input placeholder="Yaş" value={form.yas} onChange={e => setForm({...form, yas: e.target.value})} required />
          </div>
          <input placeholder="Resim URL" value={form.resim_url} onChange={e => setForm({...form, resim_url: e.target.value})} required />
          <textarea placeholder="Açıklama" value={form.aciklama} onChange={e => setForm({...form, aciklama: e.target.value})} required></textarea>
          
          <button className="btn" style={{width:'100%', background: duzenlemeModu ? 'orange' : 'var(--ana-pembe)'}}>
              {duzenlemeModu ? 'Güncellemeyi Kaydet' : 'Kaydet'}
          </button>
          
          {duzenlemeModu && (
              <button type="button" onClick={iptalEt} className="btn" style={{width:'100%', marginTop:'10px', background:'#555'}}>İptal</button>
          )}
        </form>
      </div>

      {/* --- B) LİSTE --- */}
      <h2 style={{textAlign:'center', color:'var(--ana-pembe)'}}>🐶 Mevcut Hayvanlar</h2>
      <table style={{width:'100%', background:'white', padding:'20px', borderRadius:'10px', marginBottom:'40px', borderCollapse:'collapse'}}>
        <thead>
            <tr style={{textAlign:'left', borderBottom:'2px solid #eee'}}>
                <th>Resim</th><th>İsim</th><th>Durum</th><th>İşlem</th>
            </tr>
        </thead>
        <tbody>
            {hayvanlar.map(h => (
                <tr key={h.id} style={{borderBottom:'1px solid #eee'}}>
                    <td style={{padding:'10px'}}><img src={h.resim_url} alt="" style={{width:'50px', height:'50px', borderRadius:'50%', objectFit:'cover'}}/></td>
                    <td>{h.isim} <br/> <small>{h.tur} • {h.yas}</small></td>
                    <td>{h.durum === 'Sahiplendirildi' ? '🏠 Sahiplendirildi' : '🟢 Müsait'}</td>
                    <td>
                        <button onClick={() => handleDuzenle(h)} style={{marginRight:'5px', cursor:'pointer', padding:'5px'}}>✏️</button>
                        <button onClick={() => handleSil(h.id)} style={{cursor:'pointer', color:'red', padding:'5px'}}>🗑️</button>
                    </td>
                </tr>
            ))}
        </tbody>
      </table>

      {/* --- C) BAŞVURULAR --- */}
      <h2 style={{textAlign:'center', color:'var(--ana-pembe)'}}>📋 Gelen Başvurular</h2>
      <table style={{width:'100%', background:'white', padding:'20px', borderRadius:'10px', borderCollapse:'collapse'}}>
        <thead>
            <tr style={{textAlign:'left', borderBottom:'2px solid #eee'}}>
                <th>Başvuran</th><th>Hayvan</th><th>Durum</th><th>İşlem</th>
            </tr>
        </thead>
        <tbody>
            {basvurular.map(b => (
                <tr key={b.id} style={{borderBottom:'1px solid #eee'}}>
                    <td style={{padding:'10px'}}>{b.ad_soyad}</td>
                    <td>{b.hayvan_isim}</td>
                    <td>
                        <span style={{
                            padding:'5px', borderRadius:'5px', fontSize:'12px',
                            background: b.onay_durumu === 'Onaylandı' ? '#d4edda' : b.onay_durumu === 'Reddedildi' ? '#f8d7da' : '#fff3cd'
                        }}>{b.onay_durumu || 'Bekliyor'}</span>
                    </td>
                    <td>
                        {b.onay_durumu === 'Bekliyor' && (
                            <>
                                <button onClick={() => durumGuncelle(b.id, 'Onaylandı', b.email, b.hayvan_isim)}>✅</button> 
                                <button onClick={() => durumGuncelle(b.id, 'Reddedildi', b.email, b.hayvan_isim)}>❌</button>
                            </>
                        )}
                    </td>
                </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

// --- ANA UYGULAMA ---
function App() {
  const [user, setUser] = useState(null);

  return (
    <Router>
      <nav>
        <Link to="/" className="logo">🐾 KalpliYuva</Link>
        <div className="nav-links">
          {user ? (
            <>
              <span style={{marginRight:'10px'}}>👤 {user.ad_soyad}</span>
              {user.rol === 'admin' && <Link to="/admin" style={{color:'red'}}>YÖNETİM</Link>}
              <button onClick={() => setUser(null)} className="btn" style={{background:'#ccc', marginLeft:'10px'}}>Çıkış</button>
            </>
          ) : (
            <>
                <Link to="/register" style={{marginRight:'15px', textDecoration:'none', color:'#555'}}>Kayıt Ol</Link>
                <Link to="/login" className="btn">Giriş Yap</Link>
            </>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/basvuru/:id" element={<Basvuru user={user} />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </Router>
  );
}

export default App;
