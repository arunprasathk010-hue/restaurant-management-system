import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setTableNumber, setOrderType } from '../store/slices/cartSlice.js';
import { QrCode, Camera, AlertCircle, CheckCircle2, X } from 'lucide-react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import axios from 'axios';

const gp = {
  background: 'rgba(255,255,255,0.45)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(150,143,131,0.22)',
  boxShadow: '0 8px 32px rgba(31,24,12,0.08)',
};

const QRScanner = ({ isOpen = true, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [useCamera, setUseCamera] = useState(false);
  const [scanResult, setScanResult] = useState('');
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Hover states
  const [hoveredClose, setHoveredClose] = useState(false);
  const [hoveredToggleBtn, setHoveredToggleBtn] = useState(false);
  const [hoveredSimTable, setHoveredSimTable] = useState({});

  const verifyTableReservation = async (tableNum, qrToken) => {
    if (!user) {
      setErrorMessage('Please sign in to verify your table reservation.');
      return false;
    }
    if (!tableNum || !qrToken) {
      setErrorMessage('This QR code is not valid for table access.');
      return false;
    }
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get(`${backendUrl}/api/reservations/myreservations`, config);

      const hasApprovedBooking = data.some(
        (booking) => booking.status === 'approved' && Number(booking.tableNumber) === tableNum && booking.qrToken === qrToken
      );

      if (!hasApprovedBooking) {
        setErrorMessage(`Access Denied: This QR code is not valid for your approved reservation.`);
        return false;
      }
      return true;
    } catch (err) {
      setErrorMessage('Failed to verify table reservation. Please try again.');
      return false;
    }
  };

  // Handle successful scan
  const handleScanSuccess = async (decodedText) => {
    try {
      const trimmedText = decodedText?.trim();
      if (!trimmedText) {
        setErrorMessage('No QR content was detected.');
        return;
      }

      let tableNum = null;
      let qrToken = null;

      if (trimmedText.startsWith('royal-grove-table:')) {
        const [, tablePart, tokenPart] = trimmedText.split(':');
        tableNum = Number(tablePart);
        qrToken = tokenPart;
      } else {
        const url = new URL(trimmedText);
        tableNum = Number(url.searchParams.get('table'));
        qrToken = url.searchParams.get('token');
      }

      if (tableNum && tableNum >= 1 && tableNum <= 10 && qrToken) {
        const isValid = await verifyTableReservation(tableNum, qrToken);
        if (isValid) {
          dispatch(setTableNumber(tableNum));
          dispatch(setOrderType('dine_in'));
          onClose();
          navigate('/menu');
        }
      } else {
        setErrorMessage('This QR code is not recognized as a valid Royal Grove table token.');
      }
    } catch (err) {
      setErrorMessage('Unrecognized QR format. Please scan a valid The Royal Grove Table QR code.');
    }
  };

  // Setup camera scanner if enabled
  useEffect(() => {
    let scanner = null;
    if (useCamera && isOpen) {
      const timer = setTimeout(() => {
        const readerElement = document.getElementById("reader");
        if (!readerElement) return;

        try {
          scanner = new Html5QrcodeScanner("reader", {
            fps: 10,
            qrbox: { width: 220, height: 220 },
            aspectRatio: 1.0
          }, false);

          scanner.render((decodedText) => {
            scanner.clear();
            handleScanSuccess(decodedText);
          }, (error) => {
            // Quietly fail or log scan ticks
          });
        } catch (e) {
          console.error("Scanner setup failed:", e);
        }
      }, 200);

      return () => {
        clearTimeout(timer);
        if (scanner) {
          scanner.clear().catch(err => console.log("Failed to clear scanner:", err));
        }
      };
    }
  }, [useCamera, isOpen]);

  const handleSimulatedScan = async (tableNum) => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get(`${backendUrl}/api/reservations/myreservations`, config);
      const booking = data.find((item) => item.status === 'approved' && Number(item.tableNumber) === tableNum);
      const qrToken = booking?.qrToken;

      const isValid = await verifyTableReservation(tableNum, qrToken);
      if (isValid) {
        dispatch(setTableNumber(tableNum));
        dispatch(setOrderType('dine_in'));
        onClose();
        navigate('/menu');
      }
    } catch (err) {
      setErrorMessage('Failed to verify table reservation. Please try again.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        onClick={onClose} 
        className="absolute inset-0 transition-opacity" 
        style={{ background: 'rgba(31,24,12,0.45)', backdropFilter: 'blur(8px)' }}
      />

      {/* Box */}
      <div 
        className="relative max-w-md w-full rounded-3xl p-6 md:p-8 flex flex-col items-center transition-all duration-300"
        style={gp}
      >
        
        {/* Close Button */}
        <button 
          onClick={onClose} 
          onMouseEnter={() => setHoveredClose(true)}
          onMouseLeave={() => setHoveredClose(false)}
          style={{ 
            position: 'absolute', 
            top: '16px', 
            right: '16px', 
            width: '32px', 
            height: '32px', 
            borderRadius: '50%', 
            background: hoveredClose ? 'rgba(150,143,131,0.25)' : 'rgba(255,255,255,0.45)', 
            border: '1px solid rgba(150,143,131,0.25)', 
            color: '#1F1F1F', 
            cursor: 'pointer', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            transition: 'all 0.2s ease' 
          }}
        >
          <X className="w-4.5 h-4.5" />
        </button>

        {/* Icons & Titles */}
        <div 
          className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
          style={{
            background: 'rgba(255,255,255,0.6)',
            border: '1px solid rgba(150,143,131,0.25)',
            boxShadow: '0 4px 12px rgba(31,24,12,0.05)',
            color: '#1F1F1F'
          }}
        >
          <QrCode className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-black text-center" style={{ color: '#1F1F1F' }}>Scan Table QR Menu</h3>
        <p className="text-xs text-center mt-1.5 max-w-xs" style={{ color: '#4A4A4A' }}>
          Scan the QR code on your dining table to unlock contactless digital ordering.
        </p>

        {/* Scan states */}
        {success ? (
          <div className="my-8 flex flex-col items-center gap-3 animate-bounce">
            <CheckCircle2 className="w-12 h-12 text-[#A5A58D]" />
            <span className="text-sm font-bold" style={{ color: '#1F1F1F' }}>{scanResult}</span>
            <span className="text-[10px] uppercase tracking-wider font-bold" style={{ color: '#6B6560' }}>Loading digital menu...</span>
          </div>
        ) : errorMessage ? (
          <div 
            className="my-6 p-4 rounded-2xl flex gap-2.5 text-xs font-bold"
            style={{
              background: 'rgba(158,42,43,0.1)',
              border: '1px solid rgba(158,42,43,0.25)',
              color: '#9E2A2B'
            }}
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <div className="space-y-1">
              <span className="font-extrabold block">Scan Error</span>
              <span>{errorMessage}</span>
              <button 
                onClick={() => setErrorMessage('')} 
                className="underline block mt-1"
                style={{ color: '#1F1F1F' }}
              >
                Try Again
              </button>
            </div>
          </div>
        ) : (
          <div className="my-6 w-full flex flex-col items-center justify-center">
            
            {useCamera ? (
              <div 
                className="w-full rounded-2xl overflow-hidden aspect-square flex items-center justify-center p-2"
                style={{
                  background: 'rgba(255,255,255,0.4)',
                  border: '1px solid rgba(150,143,131,0.25)'
                }}
              >
                <div id="reader" className="w-full h-full" style={{ border: 'none' }} />
              </div>
            ) : (
              <div className="w-full flex flex-col items-center gap-4 py-4">
                {/* Visual scan graphic box */}
                <div 
                  className="relative w-44 h-44 rounded-2xl flex items-center justify-center overflow-hidden group"
                  style={{
                    background: 'rgba(255,255,255,0.3)',
                    border: '1px solid rgba(150,143,131,0.25)'
                  }}
                >
                  <div 
                    className="absolute inset-x-2 h-[2px] animate-pulse top-1/2" 
                    style={{ background: '#968F83' }}
                  />
                  <QrCode className="w-20 h-20 text-[#968F83] group-hover:scale-105 transition-transform duration-500" />
                </div>
                
                {/* Helper options */}
                <div className="w-full space-y-2">
                  <span className="text-[10px] block text-center uppercase tracking-[0.15em] font-black" style={{ color: '#6B6560' }}>
                    Test Simulators
                  </span>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                      <button
                        key={num}
                        onClick={() => handleSimulatedScan(num)}
                        onMouseEnter={() => setHoveredSimTable(prev => ({ ...prev, [num]: true }))}
                        onMouseLeave={() => setHoveredSimTable(prev => ({ ...prev, [num]: false }))}
                        style={{
                          background: hoveredSimTable[num] ? '#1F1F1F' : 'rgba(255,255,255,0.5)',
                          border: hoveredSimTable[num] ? '1px solid #1F1F1F' : '1px solid rgba(150,143,131,0.25)',
                          color: hoveredSimTable[num] ? '#FFFFFF' : '#4A4A4A',
                          padding: '6px 12px',
                          borderRadius: '8px',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          transition: 'all 0.2s ease',
                          cursor: 'pointer'
                        }}
                      >
                        Scan Table #{num}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            {/* Toggle Stream Option */}
            <button
              onClick={() => setUseCamera(!useCamera)}
              onMouseEnter={() => setHoveredToggleBtn(true)}
              onMouseLeave={() => setHoveredToggleBtn(false)}
              style={{
                marginTop: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.75rem',
                fontWeight: 'bold',
                color: hoveredToggleBtn ? '#1F1F1F' : '#6B6560',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                transition: 'color 0.2s ease'
              }}
            >
              <Camera className="w-4 h-4" />
              {useCamera ? 'Switch to Simulator' : 'Use Active Camera Stream'}
            </button>
          </div>
        )}

        <div className="w-full pt-4 text-center" style={{ borderTop: '1px solid rgba(150,143,131,0.22)' }}>
          <span className="text-[10px] font-bold" style={{ color: '#6B6560' }}>
            No scan needed? Choose Takeaway or Delivery in your cart drawer.
          </span>
        </div>
      </div>
    </div>
  );
};

export default QRScanner;
