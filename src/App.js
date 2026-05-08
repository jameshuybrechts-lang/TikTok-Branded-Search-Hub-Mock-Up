import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  Search, 
  X, 
  Heart, 
  VolumeX, 
  BadgeCheck,
  LayoutDashboard,
  Type,
  Image as ImageIcon,
  AtSign,
  Paintbrush,
  Download,
  UploadCloud,
  Wand2,
  Loader2,
  Shuffle
} from 'lucide-react';

export default function CampaignStudio() {
  const [isExporting, setIsExporting] = useState(false);
  const [isDetectingColor, setIsDetectingColor] = useState(false);
  const [isFetchingTk, setIsFetchingTk] = useState({}); // New state for loading spinners
  
  const [campaign, setCampaign] = useState({
    brandName: 'Nike',
    category: 'Basketball',
    brandColor: '#000000',
    bannerImage: 'https://images.unsplash.com/photo-1542652694-40abf526446e?auto=format&fit=crop&w=800&q=80',
    bannerTitle: 'Discover more',
    ctaText: 'Discover more from Nike',
    accountHandle: 'nike',
    brandLogo: '',
    video1: '',
    video2: '',
    prod1: '',
    prod2: '',
    prod3: ''
  });

  // Debounced theme for instant keyword image mapping
  const [imageTheme, setImageTheme] = useState(campaign.category);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setImageTheme(campaign.category || 'fashion');
    }, 400); 
    return () => clearTimeout(timeoutId);
  }, [campaign.category]);

  const brandDictionary = {
    'jordan': { color: '#E3000F', handle: 'jumpman23', name: 'Jordan Brand' },
    'jumpman23': { color: '#E3000F', handle: 'jumpman23', name: 'Jordan Brand' },
    'nike': { color: '#000000', handle: 'nike', name: 'Nike' },
    'levis': { color: '#C41230', handle: 'levis', name: "Levi's" },
    'livis': { color: '#C41230', handle: 'levis', name: "Levi's" }, 
    'adidas': { color: '#000000', handle: 'adidas', name: 'adidas' },
    'supreme': { color: '#DA291C', handle: 'supremenewyork', name: 'Supreme' },
    'vans': { color: '#C9002B', handle: 'vans', name: 'Vans' },
    'puma': { color: '#000000', handle: 'puma', name: 'PUMA' },
    'newbalance': { color: '#E21836', handle: 'newbalance', name: 'New Balance' },
    'andrexuk': { 
      color: '#002E6D', handle: 'andrexuk', name: 'Andrex',
      media: {
        v1: 'https://www.tiktok.com/@andrexuk/video/7631200068225387779',
        v2: 'https://www.tiktok.com/@andrexuk/video/7626761762116881686',
        p1: 'https://www.tiktok.com/@andrexuk/video/7621255853503106337', // Example recent post
        p2: 'https://www.tiktok.com/@andrexuk/video/7619416550742117664', // Example recent post
        p3: 'https://www.tiktok.com/@andrexuk/video/7616474148493069584'  // Example recent post
      }
    }
  };

  // Upgraded, Fast & Reliable TikTok Thumbnail Fetcher with Fallbacks
  const fetchTikTokThumbnail = async (name, url) => {
    setIsFetchingTk(prev => ({ ...prev, [name]: true }));
    
    // Format the oEmbed request URL
    const oembedUrl = `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`;
    
    try {
      // Attempt 1: Fast Raw JSON Proxy
      const response = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(oembedUrl)}`);
      if (!response.ok) throw new Error('Proxy 1 failed');
      
      const data = await response.json();
      if (data.thumbnail_url) {
        setCampaign(prev => ({ ...prev, [name]: data.thumbnail_url }));
        setIsFetchingTk(prev => ({ ...prev, [name]: false }));
        return; // Success, exit function
      }
    } catch (err) {
      console.warn("Primary proxy failed, engaging fallback...", err);
    }

    try {
      // Attempt 2: Reliable Backup Proxy
      const fallbackResponse = await fetch(`https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(oembedUrl)}`);
      if (!fallbackResponse.ok) throw new Error('Proxy 2 failed');
      
      const fallbackData = await fallbackResponse.json();
      if (fallbackData.thumbnail_url) {
        setCampaign(prev => ({ ...prev, [name]: fallbackData.thumbnail_url }));
      } else {
        alert("Could not load this TikTok thumbnail. The video might be private or deleted.");
      }
    } catch (err) {
      console.error("All TikTok fetch attempts failed:", err);
      alert("TikTok servers rejected the request. Please try right-clicking the video thumbnail and using 'Copy Image Address' instead.");
    } finally {
      setIsFetchingTk(prev => ({ ...prev, [name]: false }));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let updates = { [name]: value };

    // Auto-update CTA text when Brand Name changes
    if (name === 'brandName') {
      updates.ctaText = `Discover more from ${value}`;
    }

    if (name === 'accountHandle') {
      const cleanHandle = value.toLowerCase().replace('@', '').trim();
      if (brandDictionary[cleanHandle]) {
        updates.brandName = brandDictionary[cleanHandle].name;
        updates.ctaText = `Discover more from ${brandDictionary[cleanHandle].name}`;
      }
    }

    setCampaign(prev => ({ ...prev, ...updates }));

    // Intercept TikTok URLs only if the URL actually changed to prevent loop fetching
    if (['video1', 'video2', 'prod1', 'prod2', 'prod3'].includes(name) && value.includes('tiktok.com')) {
      if (campaign[name] !== value) {
        fetchTikTokThumbnail(name, value);
      }
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setCampaign(prev => ({ ...prev, bannerImage: imageUrl }));
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setCampaign(prev => ({ ...prev, brandLogo: imageUrl }));
    }
  };

  const extractColorFromImage = () => {
    if (!campaign.bannerImage) {
      alert("Please upload a Top Banner Image first.");
      return;
    }

    setIsDetectingColor(true);

    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, img.width, img.height);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        
        let maxScore = -1;
        let bestRGB = { r: 227, g: 0, b: 15 }; 

        for (let i = 0; i < imageData.length; i += 16) { 
          const r = imageData[i];
          const g = imageData[i+1];
          const b = imageData[i+2];
          
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const saturation = max === 0 ? 0 : (max - min) / max;
          const value = max / 255;
          const score = saturation * value;
          
          if (score > maxScore && score > 0.1) {
            maxScore = score;
            bestRGB = { r, g, b };
          }
        }

        const hex = "#" + ((1 << 24) + (bestRGB.r << 16) + (bestRGB.g << 8) + bestRGB.b).toString(16).slice(1).toUpperCase();
        setCampaign(prev => ({ ...prev, brandColor: hex }));
      } catch (err) {
        console.error("Color extraction error:", err);
        alert("Could not extract color. Upload a local file for best results.");
      } finally {
        setIsDetectingColor(false);
      }
    };
    img.onerror = () => {
      alert("Could not load image. Try uploading a file directly.");
      setIsDetectingColor(false);
    };
    img.src = campaign.bannerImage;
  };

  // Helper to roll a brand new random image into an override slot
  const rollRandomImage = (slotName, aspectType) => {
    const theme = (campaign.category || 'fashion').trim().replace(/\s+/g, ',');
    const w = aspectType === 'video' ? 600 : 300;
    const h = aspectType === 'video' ? 1200 : 400;
    const randomLock = Math.floor(Math.random() * 100000);
    const newUrl = `https://loremflickr.com/${w}/${h}/${theme}?lock=${randomLock}`;
    
    setCampaign(prev => ({ ...prev, [slotName]: newUrl }));
  };

  const hexToRgba = (hex, alpha = 1) => {
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    const fullHex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
    if (!result) return `rgba(227, 0, 15, ${alpha})`; 
    return `rgba(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}, ${alpha})`;
  };

  const handleExport = () => {
    setIsExporting(true);
    const executeExport = async () => {
      try {
        const element = document.getElementById('mockup-container');
        const canvas = await window.html2canvas(element, { 
           scale: 2, 
           useCORS: true, 
           backgroundColor: '#121212'
        });
        const link = document.createElement('a');
        link.download = `${campaign.brandName.replace(/\s+/g, '-').toLowerCase()}-mockup.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      } catch (err) {
        console.error("Export failed:", err);
        alert("Export failed. Ensure all images are fully loaded before exporting.");
      } finally {
        setIsExporting(false);
      }
    };

    if (window.html2canvas) {
      executeExport();
    } else {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
      script.onload = executeExport;
      document.body.appendChild(script);
    }
  };

  const tabs = ['Top', 'Videos', 'Users', 'Sounds', 'Shop', 'LIVE'];
  
  const getThemeImages = (themeStr) => {
    const theme = themeStr.toLowerCase();
    const collections = {
      basketball: [
        'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=600&q=80', 
        'https://images.unsplash.com/photo-1519861531473-920026073cb6?auto=format&fit=crop&w=600&q=80', 
        'https://images.unsplash.com/photo-1515523110800-9415d13b84a8?auto=format&fit=crop&w=300&q=80', 
        'https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?auto=format&fit=crop&w=300&q=80', 
        'https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&w=300&q=80'  
      ],
      jeans: [
        'https://images.unsplash.com/photo-1542272604-780c8d52a5ce?auto=format&fit=crop&w=600&q=80', 
        'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=600&q=80', 
        'https://images.unsplash.com/photo-1602293589930-45aad59ba3ab?auto=format&fit=crop&w=300&q=80', 
        'https://images.unsplash.com/photo-1582552938357-32b906df40cb?auto=format&fit=crop&w=300&q=80', 
        'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=300&q=80'  
      ],
      skat: [
        'https://images.unsplash.com/photo-1564982752979-3f7ba97481f4?auto=format&fit=crop&w=600&q=80', 
        'https://images.unsplash.com/photo-1520045892732-304bc3ac5d8e?auto=format&fit=crop&w=600&q=80', 
        'https://images.unsplash.com/photo-1563212000-843ffbc264f2?auto=format&fit=crop&w=300&q=80', 
        'https://images.unsplash.com/photo-1499852225300-e7fdf131dc24?auto=format&fit=crop&w=300&q=80', 
        'https://images.unsplash.com/photo-1555543419-74d3d2db724d?auto=format&fit=crop&w=300&q=80'  
      ],
      running: [
        'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=600&q=80', 
        'https://images.unsplash.com/photo-1538366409867-0c7f21295966?auto=format&fit=crop&w=600&q=80', 
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=300&q=80', 
        'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=300&q=80', 
        'https://images.unsplash.com/photo-1605348532760-6753d2c43329?auto=format&fit=crop&w=300&q=80'  
      ],
      fashion: [
        'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80', 
        'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=600&q=80', 
        'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=300&q=80', 
        'https://images.unsplash.com/photo-1495385794356-15371f348c31?auto=format&fit=crop&w=300&q=80', 
        'https://images.unsplash.com/photo-1550614000-4b95d4ed79ea?auto=format&fit=crop&w=300&q=80'  
      ],
      default: [ 
        'https://images.unsplash.com/photo-1504450758481-7338eba7524a?auto=format&fit=crop&w=600&q=80', 
        'https://images.unsplash.com/photo-1608245449230-4ac19066d2d0?auto=format&fit=crop&w=600&q=80', 
        'https://images.unsplash.com/photo-1605348532760-6753d2c43329?auto=format&fit=crop&w=300&q=80', 
        'https://images.unsplash.com/photo-1582552938357-32b906df40cb?auto=format&fit=crop&w=300&q=80', 
        'https://images.unsplash.com/photo-1550614000-4b95d4ed79ea?auto=format&fit=crop&w=300&q=80'  
      ]
    };

    const key = Object.keys(collections).find(k => theme.includes(k)) || 'default';
    return collections[key];
  };

  const themeImages = getThemeImages(imageTheme);

  const dynamicVideos = [
    {
      id: 1,
      image: campaign.video1 || themeImages[0] || 'https://images.unsplash.com/photo-1504450758481-7338eba7524a?auto=format&fit=crop&w=600&q=80',
      views: '2041',
      username: campaign.brandName || 'Brand Name',
      verified: true,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'
    },
    {
      id: 2,
      // Solid fallback ensures second video always has an image
      image: campaign.video2 || themeImages[1] || 'https://images.unsplash.com/photo-1608245449230-4ac19066d2d0?auto=format&fit=crop&w=600&q=80',
      views: '6152',
      username: campaign.brandName || 'Brand Name',
      verified: true,
      avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=100&q=80'
    }
  ];

  return (
    <div className="flex h-screen bg-neutral-950 font-sans text-white overflow-hidden">
      
      {/* LEFT PANEL: Editor Controls */}
      <div className="w-[400px] border-r border-neutral-800 bg-[#0a0a0a] flex flex-col z-20 shadow-2xl relative">
        <div className="p-6 border-b border-neutral-800">
          <div className="flex items-center space-x-3">
            <div className="bg-white/10 p-2 rounded-lg flex-shrink-0">
              <LayoutDashboard className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-bold tracking-tight leading-tight">TikTok Branded Search Hub Mockup Builder</h1>
          </div>
          <p className="text-neutral-400 text-sm mt-2">Edit variables to generate live mockups.</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          <div>
            <label className="flex items-center text-sm font-medium text-neutral-300 mb-2">
              <AtSign className="w-4 h-4 mr-2 text-neutral-500" /> TikTok Account Handle
            </label>
            <input 
              type="text" name="accountHandle"
              placeholder="e.g. nike"
              value={campaign.accountHandle} onChange={handleInputChange}
              className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-2 text-[#20D5EC] font-medium focus:outline-none focus:border-[#20D5EC] focus:ring-1 focus:ring-[#20D5EC] transition-colors placeholder:text-neutral-600"
            />
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-neutral-300 mb-2">
              <Type className="w-4 h-4 mr-2 text-neutral-500" /> Brand Name
            </label>
            <input 
              type="text" name="brandName"
              placeholder="e.g. Nike"
              value={campaign.brandName} onChange={handleInputChange}
              className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-2 text-[#20D5EC] font-medium focus:outline-none focus:border-[#20D5EC] focus:ring-1 focus:ring-[#20D5EC] transition-colors placeholder:text-neutral-600"
            />
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-neutral-300 mb-2">
              <Search className="w-4 h-4 mr-2 text-neutral-500" /> Category / Theme
            </label>
            <input 
              type="text" name="category"
              value={campaign.category} onChange={handleInputChange}
              placeholder="e.g. basketball, jeans, skate, running, fashion"
              className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-white/30 transition-colors"
            />
            <p className="text-xs text-neutral-500 mt-1.5">Images pull curated collections based on theme.</p>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-neutral-300 mb-2">
              <ImageIcon className="w-4 h-4 mr-2 text-neutral-500" /> Top Banner Image
            </label>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-neutral-800 border-dashed rounded-lg cursor-pointer bg-neutral-900/50 hover:bg-neutral-800 transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                  <UploadCloud className="w-6 h-6 mb-2 text-neutral-500" />
                  <p className="mb-1 text-sm text-neutral-400"><span className="font-semibold text-white">Click to upload</span></p>
                </div>
                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
              </label>
            </div>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-neutral-300 mb-2">
              <ImageIcon className="w-4 h-4 mr-2 text-neutral-500" /> TikTok account Logo (Avatars)
            </label>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-20 border-2 border-neutral-800 border-dashed rounded-lg cursor-pointer bg-neutral-900/50 hover:bg-neutral-800 transition-colors">
                <div className="flex flex-col items-center justify-center pt-3 pb-3 text-center">
                  <UploadCloud className="w-5 h-5 mb-1 text-neutral-500" />
                  <p className="mb-1 text-xs text-neutral-400"><span className="font-semibold text-white">Click to upload logo</span></p>
                </div>
                <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
              </label>
            </div>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-neutral-300 mb-2">
              <Type className="w-4 h-4 mr-2 text-neutral-500" /> Banner Title
            </label>
            <input 
              type="text" name="bannerTitle"
              placeholder="e.g. Discover more"
              value={campaign.bannerTitle} onChange={handleInputChange}
              className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-2 text-[#20D5EC] font-medium focus:outline-none focus:border-[#20D5EC] focus:ring-1 focus:ring-[#20D5EC] transition-colors placeholder:text-neutral-600"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="flex items-center text-sm font-medium text-neutral-300">
                <Paintbrush className="w-4 h-4 mr-2 text-neutral-500" /> Brand Color (Glow Effect)
              </label>
              <button 
                onClick={extractColorFromImage}
                disabled={isDetectingColor}
                className="flex items-center text-xs bg-neutral-800 hover:bg-neutral-600 text-white px-2 py-1.5 rounded transition-colors shadow-sm border border-white/5 active:scale-95 disabled:opacity-50"
                title="Extracts the most vibrant color from your uploaded Top Banner"
              >
                {isDetectingColor ? <Loader2 className="w-3 h-3 mr-1.5 animate-spin text-blue-400" /> : <Wand2 className="w-3 h-3 mr-1.5 text-blue-400" />}
                Pull from Banner
              </button>
            </div>
            <p className="text-xs text-neutral-500 mb-2">Auto-extracted from your banner. Click the color wheel to adjust if it doesn't look quite right.</p>
            <div className="flex space-x-3">
              <input 
                type="color" name="brandColor"
                value={campaign.brandColor} onChange={handleInputChange}
                className="h-10 w-14 rounded bg-neutral-900 border border-neutral-700 p-0.5 cursor-pointer focus:outline-none focus:border-[#20D5EC] focus:ring-1 focus:ring-[#20D5EC]"
              />
              <input 
                type="text" name="brandColor"
                value={campaign.brandColor} onChange={handleInputChange}
                className="flex-1 bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-2 text-[#20D5EC] font-medium focus:outline-none focus:border-[#20D5EC] focus:ring-1 focus:ring-[#20D5EC] transition-colors uppercase placeholder:text-neutral-600"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-neutral-300 mb-2">
              <ChevronLeft className="w-4 h-4 mr-2 text-neutral-500 rotate-180" /> CTA Text
            </label>
            <input 
              type="text" name="ctaText"
              placeholder="e.g. Discover more from Nike"
              value={campaign.ctaText} onChange={handleInputChange}
              className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-2 text-[#20D5EC] font-medium focus:outline-none focus:border-[#20D5EC] focus:ring-1 focus:ring-[#20D5EC] transition-colors placeholder:text-neutral-600"
            />
          </div>

          {/* Media Overrides Section */}
          <div className="pt-4 border-t border-neutral-800">
            <h3 className="text-sm font-bold text-neutral-300 mb-4 flex items-center">
              <ImageIcon className="w-4 h-4 mr-2" /> Specific Pinned videos
            </h3>
            <p className="text-xs text-neutral-500 mb-4">
              Paste an image URL, or <strong>paste a TikTok Video URL</strong> to automatically pull its thumbnail. Click shuffle for a random category image.
              <span className="block mt-2 text-blue-400 font-medium bg-blue-500/10 p-2.5 rounded border border-blue-500/20">
                ⏳ Note: Extracting thumbnails from TikTok URLs can take 1-3 minutes. Please be patient while the loader spins!
              </span>
            </p>
            
            <div className="space-y-3">
              {/* Video 1 Override */}
              <div className="flex space-x-2">
                <div className="relative flex-1">
                  <input 
                    type="text" name="video1" placeholder="Image or TikTok URL"
                    value={campaign.video1} onChange={handleInputChange}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-white/30 text-xs pr-8"
                  />
                  {isFetchingTk['video1'] && <Loader2 className="absolute right-2.5 top-2 w-4 h-4 animate-spin text-blue-500" />}
                </div>
                <button 
                  onClick={() => rollRandomImage('video1', 'video')}
                  className="p-2 bg-neutral-800 rounded-lg hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors"
                  title="Shuffle / Regenerate Image"
                >
                  <Shuffle className="w-4 h-4" />
                </button>
              </div>
              
              {/* Video 2 Override */}
              <div className="flex space-x-2">
                <div className="relative flex-1">
                  <input 
                    type="text" name="video2" placeholder="Image or TikTok URL"
                    value={campaign.video2} onChange={handleInputChange}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-white/30 text-xs pr-8"
                  />
                  {isFetchingTk['video2'] && <Loader2 className="absolute right-2.5 top-2 w-4 h-4 animate-spin text-blue-500" />}
                </div>
                <button 
                  onClick={() => rollRandomImage('video2', 'video')}
                  className="p-2 bg-neutral-800 rounded-lg hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors"
                  title="Shuffle / Regenerate Image"
                >
                  <Shuffle className="w-4 h-4" />
                </button>
              </div>

              {/* Product 1 Override */}
              <div className="flex space-x-2">
                <div className="relative flex-1">
                  <input 
                    type="text" name="prod1" placeholder="Image or TikTok URL"
                    value={campaign.prod1} onChange={handleInputChange}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-white/30 text-xs pr-8"
                  />
                  {isFetchingTk['prod1'] && <Loader2 className="absolute right-2.5 top-2 w-4 h-4 animate-spin text-blue-500" />}
                </div>
                <button 
                  onClick={() => rollRandomImage('prod1', 'product')}
                  className="p-2 bg-neutral-800 rounded-lg hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors"
                  title="Shuffle / Regenerate Image"
                >
                  <Shuffle className="w-4 h-4" />
                </button>
              </div>

              {/* Product 2 Override */}
              <div className="flex space-x-2">
                <div className="relative flex-1">
                  <input 
                    type="text" name="prod2" placeholder="Image or TikTok URL"
                    value={campaign.prod2} onChange={handleInputChange}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-white/30 text-xs pr-8"
                  />
                  {isFetchingTk['prod2'] && <Loader2 className="absolute right-2.5 top-2 w-4 h-4 animate-spin text-blue-500" />}
                </div>
                <button 
                  onClick={() => rollRandomImage('prod2', 'product')}
                  className="p-2 bg-neutral-800 rounded-lg hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors"
                  title="Shuffle / Regenerate Image"
                >
                  <Shuffle className="w-4 h-4" />
                </button>
              </div>

              {/* Product 3 Override */}
              <div className="flex space-x-2">
                <div className="relative flex-1">
                  <input 
                    type="text" name="prod3" placeholder="Image or TikTok URL"
                    value={campaign.prod3} onChange={handleInputChange}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-white/30 text-xs pr-8"
                  />
                  {isFetchingTk['prod3'] && <Loader2 className="absolute right-2.5 top-2 w-4 h-4 animate-spin text-blue-500" />}
                </div>
                <button 
                  onClick={() => rollRandomImage('prod3', 'product')}
                  className="p-2 bg-neutral-800 rounded-lg hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors"
                  title="Shuffle / Regenerate Image"
                >
                  <Shuffle className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

        </div>
        
        <div className="p-6 border-t border-neutral-800 bg-[#0a0a0a]">
           <button 
              onClick={handleExport}
              disabled={isExporting}
              className="w-full bg-white text-black font-bold py-3 px-4 rounded-lg flex items-center justify-center hover:bg-neutral-200 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
           >
              {isExporting ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Rendering PNG...</>
              ) : (
                <><Download className="w-4 h-4 mr-2" /> Export Mockup</>
              )}
           </button>
           <p className="text-center text-[11px] text-neutral-500 mt-4 tracking-wide">
             *WIP - POC: James Huybrechts
           </p>
        </div>
      </div>

      {/* RIGHT PANEL: Live Mockup Output */}
      <div className="flex-1 bg-[#121212] flex items-center justify-center p-8 overflow-y-auto pattern-grid">
        
        <div id="mockup-container" className="w-[400px] h-[850px] min-h-[850px] max-h-[850px] bg-[#121212] relative overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-[3rem] border-[8px] border-neutral-800 flex flex-col ring-1 ring-white/10">
          
          {/* iOS Status Bar Area with Dynamic Island */}
          <div className="absolute top-0 w-full h-12 flex justify-between items-start px-7 pt-[14px] z-50 text-white pointer-events-none">
            {/* Time */}
            <span className="text-[15px] font-semibold tracking-tight leading-none w-[54px]">9:41</span>
            
            {/* Dynamic Island */}
            <div className="absolute left-1/2 -translate-x-1/2 top-2.5 w-[125px] h-[37px] bg-black rounded-[24px] flex justify-end items-center pr-4 shadow-[0_0_0_1px_rgba(255,255,255,0.05)]">
              {/* Orange recording dot */}
              <div className="w-[5px] h-[5px] bg-[#F89C1E] rounded-full opacity-90"></div>
            </div>

            {/* Right Icons (Signal, WiFi, Battery) */}
            <div className="flex space-x-[7px] items-center mt-[-1px]">
              {/* Cellular Bars */}
              <div className="flex items-end space-x-[2px] h-[11px] mb-[1px]">
                <div className="w-[3px] h-[4px] bg-white rounded-sm"></div>
                <div className="w-[3px] h-[6px] bg-white rounded-sm"></div>
                <div className="w-[3px] h-[8px] bg-white rounded-sm"></div>
                <div className="w-[3px] h-[11px] bg-white rounded-sm"></div>
              </div>
              
              {/* Wi-Fi Icon */}
              <svg width="17" height="12" viewBox="0 0 17 12" fill="none" xmlns="http://www.w3.org/2000/svg" className="mt-0.5">
                <path fillRule="evenodd" clipRule="evenodd" d="M8.50002 11.6667C9.51255 11.6667 10.3334 10.8459 10.3334 9.83334C10.3334 8.82082 9.51255 8.00001 8.50002 8.00001C7.4875 8.00001 6.66669 8.82082 6.66669 9.83334C6.66669 10.8459 7.4875 11.6667 8.50002 11.6667Z" fill="white"/>
                <path fillRule="evenodd" clipRule="evenodd" d="M8.5 5.50001C6.26425 5.50001 4.25419 6.44445 2.85303 7.94165C2.52044 8.2971 1.96191 8.31649 1.60647 7.9839C1.25102 7.65131 1.23162 7.09278 1.56422 6.73733C3.33235 4.84803 5.78768 3.66668 8.5 3.66668C11.2123 3.66668 13.6677 4.84803 15.4358 6.73733C15.7684 7.09278 15.749 7.65131 15.3935 7.9839C15.0381 8.31649 14.4796 8.2971 14.147 7.94165C12.7458 6.44445 10.7358 5.50001 8.5 5.50001Z" fill="white"/>
                <path fillRule="evenodd" clipRule="evenodd" d="M8.5 0C5.16684 0 2.14668 1.34117 -0.177439 3.5186C-0.544265 3.86221 -0.562947 4.43798 -0.21934 4.8048C0.124268 5.17163 0.700035 5.19031 1.06686 4.8467C3.05607 2.98188 5.63935 1.83333 8.5 1.83333C11.3607 1.83333 13.9439 2.98188 15.9331 4.8467C16.3 5.19031 16.8757 5.17163 17.2193 4.8048C17.5629 4.43798 17.5443 3.86221 17.1774 3.5186C14.8533 1.34117 11.8332 0 8.5 0Z" fill="white"/>
              </svg>

              {/* Battery */}
              <div className="flex items-center">
                <div className="w-[23px] h-[12px] border-[1px] border-white/50 rounded-[4px] p-[1.5px] flex items-center">
                  <div className="bg-white h-full w-[14px] rounded-[1.5px]"></div>
                </div>
                <div className="w-[1.5px] h-[4px] bg-white/50 rounded-r-sm"></div>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar pb-10 relative bg-[#121212]">
            
            <div className="absolute inset-0 z-0 pointer-events-none">
               <div 
                 className="w-full h-[550px]" 
                 style={{ 
                   background: `linear-gradient(to bottom, ${hexToRgba(campaign.brandColor, 0.7)}, ${hexToRgba(campaign.brandColor, 0.3)}, transparent)` 
                 }}
               />
            </div>

            <div 
              className="relative pt-[56px] pb-0 px-4 sticky top-0 z-40 backdrop-blur-md"
              style={{
                background: `linear-gradient(to bottom, ${hexToRgba(campaign.brandColor, 0.95)}, ${hexToRgba(campaign.brandColor, 0.85)} 70%, transparent)`
              }}
            >
              <div className="flex items-center space-x-[14px] text-white mb-4 px-1">
                <ChevronLeft className="w-[26px] h-[26px] cursor-pointer stroke-[2.5px]" />
                <div className="flex-1 flex items-center bg-white/20 backdrop-blur-md rounded-[8px] px-3 py-2 shadow-sm">
                  <Search className="w-[18px] h-[18px] text-white/90 mr-2 stroke-[2.5px]" />
                  <input 
                    type="text" 
                    value={campaign.brandName || 'Search'}
                    readOnly
                    className="bg-transparent text-white w-full outline-none text-[16px] font-medium tracking-wide"
                  />
                  <div className="bg-white/20 rounded-full p-[2px] cursor-pointer">
                    <X className="w-3.5 h-3.5 text-white/90 stroke-[2.5px]" />
                  </div>
                </div>
                
                {/* Custom 2-line Filter Icon perfectly matching the reference */}
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="cursor-pointer text-white">
                  <line x1="3" y1="8" x2="5" y2="8" />
                  <circle cx="8" cy="8" r="2" />
                  <line x1="11" y1="8" x2="21" y2="8" />
                  <line x1="3" y1="16" x2="13" y2="16" />
                  <circle cx="16" cy="16" r="2" />
                  <line x1="19" y1="16" x2="21" y2="16" />
                </svg>
              </div>

              <div className="flex space-x-[22px] overflow-x-auto no-scrollbar text-[15px] font-semibold text-white/70 px-1">
                {tabs.map((tab) => (
                  <div key={tab} className={`relative pb-2 cursor-pointer whitespace-nowrap ${tab === 'Top' ? 'text-white' : ''}`}>
                    {tab}
                    {tab === 'Top' && (
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[22px] h-[3px] bg-white rounded-full" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 w-full flex flex-col pt-0 pb-2">
              
              <div className="w-full h-[130px] relative -mt-4">
                {/* Image layer with a CSS mask to fade top and bottom perfectly into the background */}
                <div 
                  className="absolute inset-0 w-full h-full"
                  style={{
                    maskImage: 'linear-gradient(to bottom, transparent 0%, black 15%, black 70%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 15%, black 70%, transparent 100%)'
                  }}
                >
                  {campaign.bannerImage ? (
                    <img 
                      crossOrigin="anonymous"
                      src={campaign.bannerImage} 
                      alt="Campaign Banner" 
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1542652694-40abf526446e?auto=format&fit=crop&w=800&q=80'; }}
                    />
                  ) : (
                    <div className="w-full h-full bg-white/5 flex items-center justify-center">
                      <ImageIcon className="w-8 h-8 text-white/20" />
                    </div>
                  )}
                </div>
                
                {/* Text overlaid on the faded section */}
                <div className="absolute bottom-0 left-4 right-4 flex flex-col items-start z-10">
                  <span className="bg-white/20 backdrop-blur-md text-white/90 text-[10px] font-bold px-1.5 py-[2px] rounded-[3px] mb-1">
                    Ad
                  </span>
                  <h2 className="text-white text-[20px] font-bold leading-tight drop-shadow-md" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}>
                    {campaign.bannerTitle || 'Discover more'}
                  </h2>
                </div>
              </div>

              <div className="relative px-4 mt-2">
                <div className="relative w-full bg-white/10 hover:bg-white/15 border border-white/5 transition-colors backdrop-blur-md rounded-[8px] px-4 py-2 flex justify-between items-center cursor-pointer shadow-sm">
                  <span className="text-white/90 text-[13.5px] font-medium tracking-tight">
                    {campaign.ctaText || `Discover more from ${campaign.brandName}`}
                  </span>
                  <ChevronLeft className="w-4 h-4 text-white rotate-180 stroke-[2.5px]" />
                </div>
              </div>
            </div>

            <div className="relative z-10 flex gap-[3px] px-1 mb-2">
              {dynamicVideos.map((video) => (
                <div key={video.id} className="relative flex-1 aspect-[9/16] bg-neutral-900/40 rounded-[4px] overflow-hidden cursor-pointer group shadow-lg border border-white/5">
                  
                  <img 
                    crossOrigin="anonymous"
                    src={video.image} 
                    alt={`Video by ${video.username}`}
                    className="relative z-10 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 bg-neutral-800"
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1608245449230-4ac19066d2d0?auto=format&fit=crop&w=600&q=80'; }}
                  />
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/5 to-transparent flex flex-col justify-end p-2.5 z-20">
                    <div className="flex justify-end w-full mb-1 pr-0.5">
                      <VolumeX className="w-[16px] h-[16px] text-white/90 drop-shadow-md" />
                    </div>

                    <div className="flex justify-between items-center w-full pb-0.5">
                      <div className="flex items-center space-x-1.5 min-w-0 pr-2">
                        <img 
                          crossOrigin="anonymous"
                          src={campaign.brandLogo || video.avatar} 
                          alt={video.username}
                          className="w-[22px] h-[22px] rounded-full border border-white/20 shadow-sm bg-neutral-800 object-cover flex-shrink-0"
                        />
                        <div className="flex items-center text-white text-[13px] font-medium drop-shadow-md truncate">
                          <span className="truncate tracking-tight">{video.username}</span>
                          {video.verified && <BadgeCheck className="w-[13px] h-[13px] text-[#20D5EC] ml-[3px] fill-current stroke-white stroke-[0.5px] flex-shrink-0" />}
                        </div>
                      </div>
                      <div className="flex items-center text-white drop-shadow-md flex-shrink-0">
                        <Heart className="w-[14px] h-[14px] mr-[3px] fill-none stroke-[2.5px]" />
                        <span className="text-[12.5px] font-semibold tracking-tight">{video.views}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="relative z-10 bg-white rounded-t-[24px] mt-1 p-4 pb-8 shadow-[0_-15px_30px_rgba(0,0,0,0.6)]">
              <h3 className="text-black font-bold text-[17px] mb-4">Official account</h3>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 text-black">
                  <div className="w-[48px] h-[48px] bg-black rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden border border-neutral-200 shadow-sm">
                    {campaign.brandLogo ? (
                      <img crossOrigin="anonymous" src={campaign.brandLogo} className="w-full h-full object-cover" alt="Brand Logo" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-2">
                         <svg viewBox="0 0 24 24" className="w-8 h-8" style={{ fill: campaign.brandColor }} xmlns="http://www.w3.org/2000/svg">
                            <path d="M14.5 5.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm-5.7 3.8L7.5 11 9 12.5l2-3 2.5 1.5v4h2v-4.5l-2.5-1.5 1.2-2.8L16 8.5V6h-2.2l-2.2 1.4-1.4-1.4c-.6-.6-1.5-.6-2.1 0l-4 4 1.4 1.4 2.3-2.1z"/>
                         </svg>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-col leading-tight w-[160px]">
                    <div className="flex items-center">
                      <span className="text-black font-bold text-[15px] truncate">{campaign.accountHandle || 'handle'}</span>
                      <BadgeCheck className="w-[14px] h-[14px] text-[#20D5EC] ml-1 fill-current stroke-white stroke-2 flex-shrink-0" />
                    </div>
                    <div className="text-neutral-500 text-[13px] truncate">{campaign.brandName || 'Brand'}</div>
                    <div className="text-neutral-500 text-[13px] mt-0.5 whitespace-nowrap">15.2M followers · 128.4M likes</div>
                  </div>
                </div>
                
                <button 
                  className="active:scale-95 transition-all text-white font-bold py-[7px] px-[22px] rounded-full text-[14px]"
                  style={{ backgroundColor: '#DD415A' }}
                >
                  Follow
                </button>
              </div>
              
              <div className="flex gap-2 mt-5 overflow-x-auto no-scrollbar">
                 <div className="relative w-[145px] aspect-[4/5] bg-neutral-200 rounded-xl flex-shrink-0 overflow-hidden border border-neutral-100/50">
                    <img 
                      crossOrigin="anonymous" 
                      src={campaign.prod1 || themeImages[2] || 'https://images.unsplash.com/photo-1605348532760-6753d2c43329?auto=format&fit=crop&w=300&q=80'} 
                      className="absolute inset-0 z-0 w-full h-full object-cover" 
                      alt="Product 1"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1605348532760-6753d2c43329?auto=format&fit=crop&w=300&q=80'; }}
                    />
                    
                    {/* Gradient for text readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none z-10" />
                    
                    {/* Top pick badge */}
                    <div className="absolute top-2 left-2 bg-black/50 backdrop-blur-md text-white/90 text-[12px] font-medium px-2 py-0.5 rounded-[5px] z-20">
                      Top pick
                    </div>

                    {/* Heart and Count */}
                    <div className="absolute bottom-2 left-2 flex items-center text-white z-20">
                      <Heart className="w-[15px] h-[15px] mr-1 stroke-white stroke-[2.5px] fill-none" />
                      <span className="text-[13px] font-semibold tracking-tight">1.6M</span>
                    </div>
                 </div>
                 
                 <div className="relative w-[145px] aspect-[4/5] bg-neutral-200 rounded-xl flex-shrink-0 overflow-hidden border border-neutral-100/50">
                    <img 
                      crossOrigin="anonymous" 
                      src={campaign.prod2 || themeImages[3] || 'https://images.unsplash.com/photo-1582552938357-32b906df40cb?auto=format&fit=crop&w=300&q=80'} 
                      className="absolute inset-0 z-0 w-full h-full object-cover" 
                      alt="Product 2"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1582552938357-32b906df40cb?auto=format&fit=crop&w=300&q=80'; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none z-10" />
                    <div className="absolute bottom-2 left-2 flex items-center text-white z-20">
                      <Heart className="w-[15px] h-[15px] mr-1 stroke-white stroke-[2.5px] fill-none" />
                      <span className="text-[13px] font-semibold tracking-tight">1.4M</span>
                    </div>
                 </div>
                 
                 <div className="relative w-[145px] aspect-[4/5] bg-neutral-200 rounded-xl flex-shrink-0 overflow-hidden border border-neutral-100/50">
                    <img 
                      crossOrigin="anonymous" 
                      src={campaign.prod3 || themeImages[4] || 'https://images.unsplash.com/photo-1550614000-4b95d4ed79ea?auto=format&fit=crop&w=300&q=80'} 
                      className="absolute inset-0 z-0 w-full h-full object-cover" 
                      alt="Product 3"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1550614000-4b95d4ed79ea?auto=format&fit=crop&w=300&q=80'; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none z-10" />
                    <div className="absolute bottom-2 left-2 flex items-center text-white z-20">
                      <Heart className="w-[15px] h-[15px] mr-1 stroke-white stroke-[2.5px] fill-none" />
                      <span className="text-[13px] font-semibold tracking-tight">1.6M</span>
                    </div>
                 </div>
              </div>
            </div>
          </div>

        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .pattern-grid {
          background-image: linear-gradient(#1a1a1a 1px, transparent 1px), linear-gradient(90deg, #1a1a1a 1px, transparent 1px);
          background-size: 20px 20px;
        }
      `}} />
    </div>
  );
}