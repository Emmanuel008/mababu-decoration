import React from 'react';
import '../styles/Stats.css';

function Stats() {
  const stats = [
    {
      number: '500+',
      description: 'Happy clients'
    },
    {
      number: '1000+',
      description: 'Artworks Created'
    },
    {
      number: '8+',
      description: 'Years of Excellence'
    }
  ];

  return (
    <section className="stats">
      <div className="stats-container">
        {stats.map((stat, index) => (
          <div key={index} className="stat-item">
            <div className="stat-number">{stat.number}</div>
            <div className="stat-description">{stat.description}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Stats;

