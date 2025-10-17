import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Wallet, TrendingUp, TrendingDown, CreditCard, Gift } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

export default function Credits() {
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me().catch(() => null),
  });

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['userTransactions', user?.email],
    queryFn: async () => {
      if (!user) return [];
      const [sent, received] = await Promise.all([
        base44.entities.Transaction.filter({ from_user_id: user.email }),
        base44.entities.Transaction.filter({ to_user_id: user.email }),
      ]);
      return [...sent, ...received].sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    },
    enabled: !!user,
  });

  const creditPackages = [
    { credits: 5, price: 4.99, popular: false },
    { credits: 10, price: 8.99, popular: true },
    { credits: 25, price: 19.99, popular: false },
    { credits: 50, price: 34.99, popular: false },
  ];

  return (
    <div className="min-h-screen p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Wallet className="w-10 h-10 text-orange-600" />
            My Credits
          </h1>
          <p className="text-gray-600 text-lg">
            Manage your credits and view your transaction history
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Credit Balance & Purchase */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-gradient-to-br from-orange-500 via-purple-600 to-pink-600 text-white shadow-2xl">
              <CardContent className="p-8">
                <p className="text-lg text-orange-100 mb-2">Current Balance</p>
                <div className="flex items-baseline gap-2">
                  <h2 className="text-6xl font-bold">{user?.credits || 0}</h2>
                  <span className="text-2xl text-orange-200">credits</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-orange-200 shadow-xl">
              <CardContent className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <CreditCard className="w-6 h-6 text-purple-600" />
                  Purchase Credits
                </h3>
                <p className="text-gray-500 mb-6">
                  Add credits to your account to exchange for more skills. Payment processing is not yet enabled on the platform.
                </p>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {creditPackages.map(pkg => (
                    <Card
                      key={pkg.credits}
                      className={`p-4 text-center cursor-not-allowed opacity-60 hover:shadow-lg transition-all duration-200 relative
                        ${pkg.popular ? 'border-2 border-orange-500' : 'border-gray-200'}
                      `}
                    >
                      <div className="text-3xl font-bold text-purple-600 mb-1">{pkg.credits}</div>
                      <div className="text-sm text-gray-600 mb-3">credits</div>
                      <Button size="sm" className="w-full bg-gray-200 text-gray-500 cursor-not-allowed">
                        ${pkg.price}
                      </Button>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Transaction History */}
          <div className="lg:col-span-1">
            <Card className="shadow-lg border-purple-200 h-full">
              <CardContent className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  Transaction History
                </h3>
                {isLoading ? (
                  <div className="space-y-4">
                    {[1,2,3,4,5].map(i => <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse" />)}
                  </div>
                ) : transactions.length > 0 ? (
                  <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                    {transactions.map(tx => {
                      const isSent = tx.from_user_id === user?.email;
                      const Icon = 
                        tx.type === 'session_payment' ? (isSent ? TrendingDown : TrendingUp) :
                        tx.type === 'purchase' ? CreditCard : Gift;
                      const color = 
                        tx.type === 'session_payment' ? (isSent ? 'text-red-500' : 'text-green-500') :
                        'text-blue-500';

                      return (
                        <div key={tx.id} className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center ${
                            isSent ? 'bg-red-50' : 'bg-green-50'
                          }`}>
                            <Icon className={`w-5 h-5 ${isSent ? 'text-red-600' : 'text-green-600'}`} />
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-gray-800">{tx.description}</p>
                            <p className="text-xs text-gray-500">
                              {format(new Date(tx.created_date), 'MMM d, yyyy')}
                            </p>
                          </div>
                          <div className={`font-bold text-lg ${color}`}>
                            {isSent ? '-' : '+'}{tx.amount}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Wallet className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-500">No transactions yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}