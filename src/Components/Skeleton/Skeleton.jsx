import React from 'react';
import './Skeleton.css';

const Skeleton = ({ width, height, variant = 'rect' }) => {
    const style = {
        width: width || '100%',
        height: height || '20px',
    };

    return (
        <div 
            className={`skeleton-base ${variant}`} 
            style={style}
        ></div>
    );
};

export default Skeleton;
