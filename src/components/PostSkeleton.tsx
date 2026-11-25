'use client';

import React from 'react';
import styles from '@/app/search/search.module.css';

interface PostSkeletonProps {
  count?: number;
}

export default function PostSkeleton({ count = 5 }: PostSkeletonProps) {
  return (
    <div className={styles.skeletonContainer}>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className={styles.skeletonItem}>
          <div className={styles.skeletonThumb} />
          <div className={styles.skeletonBody}>
            <div className={styles.skeletonTitle} />
            <div className={styles.skeletonTitleShort} />
            <div className={styles.skeletonPrice} />
            <div className={styles.skeletonMeta} />
          </div>
        </div>
      ))}
    </div>
  );
}
