'use client';

import React from 'react';
import XeokitWrapper from '../common/XeokitWrapper';

const XeokitViewer = ({onClose}: {onClose?: () => void}) => {
    return (
        <div className="w-full h-full">
            <XeokitWrapper onClose={onClose} />
        </div>
    );
};

export default XeokitViewer;
