import Script from 'next/script';

import { AnalyticsProvider } from '.';

export class GoogleAdsProvider implements AnalyticsProvider {
  readonly name = 'google-ads';

  constructor(private readonly containerId: string, private readonly pageView?: string) {}

  getHeadScripts() {
    return (
      <>
        <Script src={`https://www.googletagmanager.com/gtm.js?id=${this.containerId}`} strategy="afterInteractive" async />
        {this.pageView && (
          <Script id={this.name} strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('event','conversion',{send_to:${JSON.stringify(this.pageView)}});`}
          </Script>
        )}
      </>
    );
  }
}
