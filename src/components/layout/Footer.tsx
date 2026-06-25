"use client";

import Link from "next/link";
import { Mail, Globe, MessageCircle } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-card text-card-foreground">
      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          <div className="col-span-2 lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <div className="w-4 h-4 border-2 border-primary-foreground rounded-full" />
              </div>
              <span className="font-bold text-xl tracking-tight">NexusPay</span>
            </Link>
            <p className="text-muted-foreground mb-6 max-w-sm">
              The financial infrastructure platform for the internet. Millions of companies of all sizes use NexusPay online and in person to accept payments, send payouts, automate financial processes, and ultimately grow revenue.
            </p>
            <div className="flex gap-4 text-muted-foreground">
              <Link href="#" className="hover:text-foreground transition-colors"><MessageCircle className="w-5 h-5" /></Link>
              <Link href="#" className="hover:text-foreground transition-colors"><Globe className="w-5 h-5" /></Link>
              <Link href="#" className="hover:text-foreground transition-colors"><Mail className="w-5 h-5" /></Link>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4 text-foreground">Products</h3>
            <ul className="space-y-3 text-muted-foreground text-sm">
              <li><Link href="#" className="hover:text-foreground transition-colors">Global Payments</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-colors">Checkout</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-colors">Billing & Subscriptions</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-colors">Fraud & Risk</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4 text-foreground">Developers</h3>
            <ul className="space-y-3 text-muted-foreground text-sm">
              <li><Link href="#" className="hover:text-foreground transition-colors">Documentation</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-colors">API Reference</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-colors">Libraries & SDKs</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-colors">Status</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4 text-foreground">Company</h3>
            <ul className="space-y-3 text-muted-foreground text-sm">
              <li><Link href="#" className="hover:text-foreground transition-colors">About</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-colors">Customers</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-colors">Careers</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-colors">Contact</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t mt-16 pt-8 flex flex-col md:flex-row items-center justify-between text-sm text-muted-foreground">
          <p>© 2026 NexusPay, Inc. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <Link href="#" className="hover:text-foreground transition-colors">Privacy & Terms</Link>
            <Link href="#" className="hover:text-foreground transition-colors">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
