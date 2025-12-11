/**
 * @file AdBanner.jsx
 * @description This component displays an advertisement banner using Google AdSense.
 * It is designed to be included in various parts of the application to generate revenue through ads.
 * The component handles the initialization of the ad script and provides a placeholder for the ad to be displayed.
 */

import React, { useEffect } from 'react';
import styles from './AdBanner.module.css';

/**
 * AdBanner component
 * @returns {JSX.Element} A container with a Google AdSense ad.
 */
const AdBanner = () => {
  useEffect(() => {
    try {
      // Initializes the ad. The `adsbygoogle` array is a global variable provided by the AdSense script.
      // Pushing an empty object to this array tells AdSense to look for and fill an ad slot.
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      // Catches and logs any errors that occur during ad initialization.
      // This is important for debugging issues with the ad setup.
      console.error("AdSense error:", e);
    }
  }, []);

  return (
    <div className={styles.adBanner}>
      {/* 
        This is the ad slot definition. It uses the `adsbygoogle` class and several data attributes
        to configure the ad.
        - `data-ad-client`: Your AdSense publisher ID.
        - `data-ad-slot`: The ID of the specific ad unit.
        - `data-ad-format`: The format of the ad (e.g., 'auto', 'rectangle', 'vertical').
        - `data-full-width-responsive`: Makes the ad responsive to the container's width.
      */}
      <ins className="adsbygoogle"
           style={{ display: 'block' }}
           data-ad-client="pub-5956035938994432" /* REPLACE WITH YOUR PUBLISher ID */
           data-ad-slot="7903886512" /* REPLACE WITH YOUR AD SLOT ID */
           data-ad-format="auto"
           data-full-width-responsive="true"></ins>
    </div>
  );
};

export default AdBanner;
