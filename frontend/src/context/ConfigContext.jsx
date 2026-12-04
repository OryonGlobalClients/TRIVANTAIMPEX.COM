import React, { createContext, useContext, useState, useEffect } from 'react';
import { DEFAULT_COMPANY_CONFIG, COMPANY_CONFIG } from '../config/company';

const ConfigContext = createContext(null);

const CONFIG_STORAGE_KEY = 'TRIVANTA_CUSTOM_CONFIG';
const INQUIRIES_STORAGE_KEY = 'trivanta_inquiries';
const APPLICATIONS_STORAGE_KEY = 'trivanta_applications';
const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

const apiRequest = async (path, options = {}) => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${res.statusText}`);
  }
  return res.json();
};

// Initial demo inquiries if none exist yet
const INITIAL_DEMO_INQUIRIES = [
  {
    id: 'inq_101',
    fullName: 'Rajesh Mohanty',
    companyName: 'Utkal Industrial Logistics Hub',
    phone: '+91 94370 12890',
    email: 'r.mohanty@utkallogistics.com',
    serviceRequired: 'Industrial & Factory Gate Guarding',
    siteLocation: 'Paradeep Port Industrial Zone, Odisha',
    estimatedRequirement: '15-20 Personnel with 24x7 Armed Patrol',
    message: 'Urgent requirement for heavy truck access gate control and perimeter security starting next month.',
    status: 'New',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: 'inq_102',
    fullName: 'Pooja Agarwal',
    companyName: 'Nexus Tech Infopark',
    phone: '+91 82491 55670',
    email: 'facilities@nexustechpark.in',
    serviceRequired: 'Mechanized Housekeeping & Floor Care',
    siteLocation: 'Chandrasekharpur, Bhubaneswar',
    estimatedRequirement: 'Complete Corporate Facility SLA',
    message: 'Looking for integrated mechanized housekeeping, scrubber driers, and washroom sanitization team.',
    status: 'Contacted',
    createdAt: new Date(Date.now() - 3600000 * 28).toISOString()
  },
  {
    id: 'inq_103',
    fullName: 'Sunil Verma',
    companyName: 'Raipur Mineral & Steel Corp',
    phone: '+91 98930 44211',
    email: 'sverma@raipurminerals.com',
    serviceRequired: '24x7 Control Room & CCTV Surveillance',
    siteLocation: 'Urla Industrial Area, Raipur, Chhattisgarh',
    estimatedRequirement: 'Remote E-Surveillance + 6 Onsite Armed Guards',
    message: 'Proposal needed for raw material yard security and live CCTV perimeter monitoring.',
    status: 'In Progress',
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString()
  }
];

// Initial demo applications if none exist yet
const INITIAL_DEMO_APPLICATIONS = [
  {
    id: 'app_201',
    fullName: 'Bikash Kumar Sahoo',
    phone: '+91 78940 33215',
    email: 'bikash.sahoo94@gmail.com',
    preferredPosition: 'Site Security Supervisor',
    location: 'Bhubaneswar, Odisha',
    resumeFileName: 'Bikash_Sahoo_CV_Security_Supervisor.pdf',
    status: 'Under Review',
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString()
  },
  {
    id: 'app_202',
    fullName: 'Dharmendra Pradhan',
    phone: '+91 93371 88402',
    email: 'd.pradhan_fire@rediffmail.com',
    preferredPosition: 'Fire & Safety Marshall',
    location: 'Angul / Talcher',
    resumeFileName: 'Dharmendra_Fire_Safety_Diploma.pdf',
    status: 'Shortlisted',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString()
  }
];

export const ConfigProvider = ({ children }) => {
  // Load config from localStorage or defaults
  const [config, setConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const merged = { ...DEFAULT_COMPANY_CONFIG, ...parsed };
        Object.assign(COMPANY_CONFIG, merged);
        return merged;
      }
    } catch (err) {
      console.error('Failed to load initial config from storage:', err);
    }
    return JSON.parse(JSON.stringify(DEFAULT_COMPANY_CONFIG));
  });

  const [lastSaved, setLastSaved] = useState(null);

  // Inquiries State
  const [inquiries, setInquiries] = useState(() => {
    try {
      const saved = localStorage.getItem(INQUIRIES_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_DEMO_INQUIRIES;
  });

  // Applications State
  const [applications, setApplications] = useState(() => {
    try {
      const saved = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_DEMO_APPLICATIONS;
  });

  // Save inquiries to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(inquiries));
    } catch (e) {}
  }, [inquiries]);

  // Save applications to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(applications));
    } catch (e) {}
  }, [applications]);

  // Sync inquiries, applications, and config from backend on mount
  useEffect(() => {
    let active = true;
    const loadFromBackend = async () => {
      try {
        const [remoteInquiries, remoteApps, remoteConfig] = await Promise.all([
          apiRequest('/api/inquiries').catch(() => null),
          apiRequest('/api/applications').catch(() => null),
          apiRequest('/api/config').catch(() => null),
        ]);

        if (!active) return;
        if (Array.isArray(remoteInquiries)) {
          setInquiries(remoteInquiries);
        }
        if (Array.isArray(remoteApps)) {
          setApplications(remoteApps);
        }
        if (remoteConfig && typeof remoteConfig === 'object') {
          const merged = { ...DEFAULT_COMPANY_CONFIG, ...remoteConfig };
          Object.assign(COMPANY_CONFIG, merged);
          setConfig(merged);
        }
      } catch (err) {
        console.warn('Backend sync skipped (using local cache):', err.message);
      }
    };
    loadFromBackend();
    return () => {
      active = false;
    };
  }, []);

  // Update Config
  const updateConfig = (newConfig) => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(newConfig));
      Object.assign(COMPANY_CONFIG, newConfig);
      setConfig({ ...newConfig });
      setLastSaved(new Date().toLocaleTimeString());
      apiRequest('/api/config', {
        method: 'PUT',
        body: JSON.stringify(newConfig),
      }).catch((err) => console.warn('Failed to sync config to backend:', err.message));
      return { success: true };
    } catch (err) {
      console.error('Failed to save config:', err);
      return { success: false, error: err.message };
    }
  };

  // Reset to Defaults
  const resetConfig = () => {
    try {
      localStorage.removeItem(CONFIG_STORAGE_KEY);
      const cloned = JSON.parse(JSON.stringify(DEFAULT_COMPANY_CONFIG));
      // Clear out keys on COMPANY_CONFIG then reassign
      Object.keys(COMPANY_CONFIG).forEach(k => delete COMPANY_CONFIG[k]);
      Object.assign(COMPANY_CONFIG, cloned);
      setConfig(cloned);
      setLastSaved(new Date().toLocaleTimeString());
      return { success: true };
    } catch (err) {
      console.error('Failed to reset config:', err);
      return { success: false, error: err.message };
    }
  };

  // Export as JSON
  const exportConfigJSON = () => {
    return JSON.stringify(config, null, 2);
  };

  // Import from JSON
  const importConfigJSON = (jsonString) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Invalid JSON structure');
      }
      return updateConfig(parsed);
    } catch (err) {
      return { success: false, error: 'Invalid JSON file: ' + err.message };
    }
  };

  // Inquiry Helpers
  const addInquiry = async (inquiry) => {
    try {
      const saved = await apiRequest('/api/inquiries', {
        method: 'POST',
        body: JSON.stringify(inquiry),
      });
      setInquiries(prev => [saved, ...prev]);
      return saved;
    } catch (err) {
      console.warn('Backend inquiry save failed, storing locally:', err.message);
      const newInquiry = {
        ...inquiry,
        id: 'inq_' + Date.now().toString(36),
        status: 'New',
        createdAt: new Date().toISOString()
      };
      setInquiries(prev => [newInquiry, ...prev]);
      return newInquiry;
    }
  };

  const updateInquiryStatus = (id, newStatus) => {
    setInquiries(prev =>
      prev.map(inq => (inq.id === id ? { ...inq, status: newStatus } : inq))
    );
    apiRequest(`/api/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus }),
    }).catch((err) => console.warn('Failed to update inquiry status on backend:', err.message));
  };

  const deleteInquiry = (id) => {
    setInquiries(prev => prev.filter(inq => inq.id !== id));
    apiRequest(`/api/inquiries/${id}`, { method: 'DELETE' }).catch((err) =>
      console.warn('Failed to delete inquiry on backend:', err.message)
    );
  };

  // Application Helpers
  const addApplication = async (app) => {
    try {
      const saved = await apiRequest('/api/applications', {
        method: 'POST',
        body: JSON.stringify(app),
      });
      setApplications(prev => [saved, ...prev]);
      return saved;
    } catch (err) {
      console.warn('Backend application save failed, storing locally:', err.message);
      const newApp = {
        ...app,
        id: 'app_' + Date.now().toString(36),
        status: 'Under Review',
        createdAt: new Date().toISOString()
      };
      setApplications(prev => [newApp, ...prev]);
      return newApp;
    }
  };

  const updateApplicationStatus = (id, newStatus) => {
    setApplications(prev =>
      prev.map(app => (app.id === id ? { ...app, status: newStatus } : app))
    );
    apiRequest(`/api/applications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus }),
    }).catch((err) => console.warn('Failed to update application status on backend:', err.message));
  };

  const deleteApplication = (id) => {
    setApplications(prev => prev.filter(app => app.id !== id));
    apiRequest(`/api/applications/${id}`, { method: 'DELETE' }).catch((err) =>
      console.warn('Failed to delete application on backend:', err.message)
    );
  };

  return (
    <ConfigContext.Provider
      value={{
        config,
        updateConfig,
        resetConfig,
        exportConfigJSON,
        importConfigJSON,
        lastSaved,
        inquiries,
        addInquiry,
        updateInquiryStatus,
        deleteInquiry,
        applications,
        addApplication,
        updateApplicationStatus,
        deleteApplication
      }}
    >
      {children}
    </ConfigContext.Provider>
  );
};

export const useCompanyConfig = () => {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useCompanyConfig must be used within a ConfigProvider');
  }
  return context;
};
