import React, { useEffect } from 'react';


const Month = ({ month }) => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const now= new Date();
  const monthIndex= ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].indexOf(month);
//   const daysInThisMonth= daysInMonth[monthIndex]?.days || 0;
  const startDate= new Date(now.getFullYear(), month, 1).getDay() 
  return (
    <div className="month">
      <h2 className="month-name">{month}</h2>
      <div className="days">
        {days.map((day) => (
          <span
            key={day}
            className="day"
          >
            {day}
          </span>
        ))}
      </div>
    <div className="dates">
       <div className='date'>
        
       </div>
    </div>
    </div>
  );
};

export default Month;
