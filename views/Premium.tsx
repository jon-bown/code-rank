import React from 'react';
import { Check, X, Crown, Zap, Sparkles, Shield } from 'lucide-react';

const Premium: React.FC = () => {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-12 animate-in fade-in duration-500">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Upgrade your Rank</h1>
        <p className="text-lg text-gray-500 dark:text-gray-400">
          Unlock the full potential of Code Rank with advanced AI features and unlimited practice.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        {/* Free Tier */}
        <PricingCard 
          title="Free" 
          price="$0" 
          period="Forever"
          description="Perfect for beginners starting their journey."
          features={[
            "Access to Learning Paths",
            "Daily Coding Challenges",
            "Basic Leaderboard Access",
            "Community Profile"
          ]}
          missing={[
            "AI Coach Assistance",
            "Create Custom Challenges",
            "Speed Competitions",
            "Badges & Advanced Stats"
          ]}
        />

        {/* Premium Tier */}
        <PricingCard 
          title="Premium" 
          price="$10" 
          period="/ month"
          isPopular
          description="For dedicated learners wanting AI guidance."
          icon={<Zap className="text-orange-500" />}
          buttonText="Go Premium"
          buttonClass="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-orange-500/25"
          features={[
            "Everything in Free",
            "AI Coach (50 hints / day)",
            "PRO Profile Badge",
            "5 Custom Challenges / day",
            "5 Speed Competitions / day"
          ]}
          missing={[
            "Unlimited Creations",
            "Unlimited Competitions",
            "Priority Execution Queue"
          ]}
        />

        {/* Unlimited Tier */}
        <PricingCard 
          title="Unlimited" 
          price="$20" 
          period="/ month"
          description="No limits. Total mastery."
          icon={<Crown className="text-yellow-500" />}
          buttonText="Get Unlimited"
          buttonClass="bg-gradient-to-r from-yellow-400 to-amber-600 hover:from-yellow-500 hover:to-amber-700 text-white shadow-yellow-500/25"
          features={[
            "Everything in Premium",
            "Unlimited Custom Challenges",
            "Unlimited Speed Competitions",
            "Unlimited AI Coach",
            "Priority Execution Queue",
            "Early Access to New Features"
          ]}
        />
      </div>

      <div className="mt-16 text-center">
        <p className="text-sm text-gray-500">
          Secure payment processing. Cancel anytime. 
          <br/>Questions? Contact support@coderank.com
        </p>
      </div>
    </div>
  );
};

interface PricingCardProps {
  title: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  missing?: string[];
  isPopular?: boolean;
  icon?: React.ReactNode;
  buttonText?: string;
  buttonClass?: string;
}

const PricingCard: React.FC<PricingCardProps> = ({ 
  title, price, period, description, features, missing = [], isPopular, icon, buttonText = "Current Plan", buttonClass = "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700"
}) => {
  return (
    <div className={`relative bg-white dark:bg-gray-900 rounded-2xl p-8 border ${isPopular ? 'border-orange-500 dark:border-orange-500 shadow-xl' : 'border-gray-200 dark:border-gray-800 shadow-sm'} flex flex-col h-full`}>
      {isPopular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
          MOST POPULAR
        </div>
      )}

      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
           {icon}
           <h3 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h3>
        </div>
        <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold text-gray-900 dark:text-white">{price}</span>
            <span className="text-gray-500 dark:text-gray-400">{period}</span>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 min-h-[40px]">{description}</p>
      </div>

      <button className={`w-full py-3 rounded-lg font-bold transition-all shadow-lg mb-8 ${buttonClass}`}>
        {buttonText}
      </button>

      <div className="space-y-4 flex-1">
        {features.map((feat, i) => (
          <div key={i} className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
            <Check size={18} className="text-green-500 shrink-0 mt-0.5" />
            <span>{feat}</span>
          </div>
        ))}
        {missing.map((feat, i) => (
          <div key={i} className="flex items-start gap-3 text-sm text-gray-400 dark:text-gray-600">
            <X size={18} className="shrink-0 mt-0.5" />
            <span>{feat}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Premium;