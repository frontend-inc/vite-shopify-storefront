import React from 'react';
import {
  RiInstagramLine,
  RiTiktokLine,
  RiFacebookFill,
} from '@remixicon/react';
import { Link, linkOptions, type LinkOptions } from '@tanstack/react-router';
import Logo from '@/components/logo';

export interface FooterLink {
  label: string;
  /** Built with `linkOptions()`, so dynamic routes carry typed params. */
  link: LinkOptions;
}

const policyLink = (label: string, handle: string): FooterLink => ({
  label,
  link: linkOptions({ to: '/policies/$handle', params: { handle } }),
});

interface FooterProps {
  storeName?: string;
  logoUrl?: string;
  copyright?: string;
  links?: FooterLink[];
  instagramUrl?: string;
  tiktokUrl?: string;
  facebookUrl?: string;
}

const Footer: React.FC<FooterProps> = ({
  storeName = 'Shop',
  logoUrl,
  copyright,
  links = [
    policyLink('Terms of Service', 'terms-of-service'),
    policyLink('Privacy Policy', 'privacy-policy'),
    policyLink('Refund Policy', 'refund-policy'),
    policyLink('Shipping Policy', 'shipping-policy'),
    policyLink('Subscription Policy', 'subscription-policy'),
  ],
  instagramUrl = '#',
  tiktokUrl = '#',
  facebookUrl = '#',
}) => {
  const socials = [
    { label: 'Instagram', url: instagramUrl, Icon: RiInstagramLine },
    { label: 'TikTok', url: tiktokUrl, Icon: RiTiktokLine },
    { label: 'Facebook', url: facebookUrl, Icon: RiFacebookFill },
  ];

  return (
    <footer className="bg-background">
      <div className="max-w-screen-2xl mx-auto px-8 py-10">
        {/* Links and socials sit on separate rows so the icons aren't
            crammed onto the end of the link list. */}
        <div className="flex flex-col items-center gap-y-5 sm:items-start">
          <Logo
            src={logoUrl}
            storeName={storeName}
            imageClassName="h-5"
            textClassName="text-base"
          />

          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:justify-start">
            {links.map((link) => (
              <Link
                key={link.label}
                {...link.link}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-col-reverse items-center gap-3 sm:flex-row sm:gap-x-5">
            <span className="flex items-center gap-x-4">
              {socials.map(({ label, url, Icon }) => (
                <a
                  key={label}
                  href={url}
                  aria-label={label}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Icon size={18} />
                </a>
              ))}
            </span>

            <p className="text-sm text-muted-foreground leading-5">
              {copyright || `© ${storeName}. All rights reserved.`}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
