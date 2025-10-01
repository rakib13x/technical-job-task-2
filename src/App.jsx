import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [websites, setWebsites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchWebsites();
  }, []);

  const fetchWebsites = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/websites');
      const data = await response.json();
      setWebsites(data);
    } catch (error) {
      console.error('Error fetching websites:', error);
      setMessage('Error loading CSV data');
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    setMessage('');
    
    try {
      const response = await fetch('http://localhost:5000/api/generate', {
        method: 'POST',
      });
      const data = await response.json();
      
      if (data.success) {
        setGenerated(true);
        setMessage(data.message);
      }
    } catch (error) {
      setMessage('Error generating websites: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    window.open('http://localhost:5000/api/download', '_blank');
  };

  return (
    <div className="App">
      <div className="container">
        <header className="header">
          <h1>🌐 CSV to React Website Generator</h1>
          <p>Generate multiple React websites from CSV data</p>
        </header>

        <div className="content">
          <section className="csv-preview">
            <h2>📊 Websites in CSV</h2>
            {websites.length > 0 ? (
              <div className="website-cards">
                {websites.map((site, index) => (
                  <div key={index} className="website-card">
                    <h3>{site.domain}</h3>
                    <p className="title">{site.title}</p>
                    <p className="description">{site.description}</p>
                    <div className="contact-info">
                      <p>📞 {site.phone}</p>
                      <p>📍 {site.address}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="loading-text">Loading CSV data...</p>
            )}
          </section>

          <section className="actions">
            <button 
              onClick={handleGenerate} 
              disabled={loading || websites.length === 0}
              className="btn btn-primary"
            >
              {loading ? '⏳ Generating...' : '🚀 Generate Websites'}
            </button>

            {generated && (
              <button 
                onClick={handleDownload}
                className="btn btn-success"
              >
                📥 Download All Websites (ZIP)
              </button>
            )}
          </section>

          {message && (
            <div className={`message ${generated ? 'success' : 'error'}`}>
              {message}
            </div>
          )}

          {generated && (
            <section className="instructions">
              <h3>✅ Websites Generated Successfully!</h3>
              <div className="instruction-box">
                <h4>📁 Build Folder Structure:</h4>
                <pre>
{`/build
  /foodexpress.com
  /techhubbd.com
  /bookbazaar.com`}
                </pre>
                
                <h4>🏃 To Run a Website:</h4>
                <ol>
                  <li>Download the ZIP file</li>
                  <li>Extract it</li>
                  <li>Navigate to any website folder:
                    <pre>cd build/foodexpress.com</pre>
                  </li>
                  <li>Install dependencies:
                    <pre>npm install</pre>
                  </li>
                  <li>Start the app:
                    <pre>npm start</pre>
                  </li>
                </ol>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;