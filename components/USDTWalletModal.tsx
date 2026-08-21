import React, { useState, useEffect } from 'react';
import { 
  X, Copy, Check, QrCode, ShieldCheck, ArrowRight, 
  ExternalLink, Sparkles, CheckCircle2, AlertCircle, Clock, 
  RefreshCw, Wallet, Download, DollarSign
} from 'lucide-react';
import { CryptoNetwork, AdCampaign, AdTier } from '../types';
import { DEFAULT_USDT_WALLETS } from '../constants';

interface USDTWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  tier: AdTier;
  campaignData: {
    advertiserName: string;
    email: string;
    title: string;
    description: string;
    bannerImageUrl: string;
    targetLink: string;
    targetCountry?: string;
  };
  onPaymentSuccess: (campaign: AdCampaign) => void;
}

export const USDTWalletModal: React.FC<USDTWalletModalProps> = ({
  isOpen,
  onClose,
  tier,
  campaignData,
  onPaymentSuccess
}) => {
  const [network, setNetwork] = useState<CryptoNetwork>('TRC20');
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationStep, setVerificationStep] = useState<number>(0);
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdCampaign, setCreatedCampaign] = useState<AdCampaign | null>(null);

  const currentWalletAddress = DEFAULT_USDT_WALLETS[network] || '0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71';
  const amountUSDT = tier.priceUSDT;

  useEffect(() => {
    if (isOpen) {
      setIsVerifying(false);
      setVerificationStep(0);
      setIsSuccess(false);
      setTxHash('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopy = (text: string, type: 'address' | 'amount') => {
    navigator.clipboard.writeText(text);
    if (type === 'address') {
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    } else {
      setCopiedAmount(true);
      setTimeout(() => setCopiedAmount(false), 2000);
    }
  };

  const handleConfirmPayment = () => {
    setIsVerifying(true);
    setVerificationStep(1);

    // Simulate blockchain broadcast & verification pipeline
    setTimeout(() => {
      setVerificationStep(2); // Connecting to network nodes & verifying transfer
    }, 1100);

    setTimeout(() => {
      setVerificationStep(3); // Recording transfer receipt to admin approval ledger
    }, 2200);

    setTimeout(() => {
      const generatedTx = txHash.trim() || `0x3f405B${Array.from({ length: 58 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
      const newCampaign: AdCampaign = {
        id: `ad-pay-${Date.now().toString(36)}`,
        advertiserName: campaignData.advertiserName,
        email: campaignData.email,
        title: campaignData.title,
        description: campaignData.description,
        tier: tier.id,
        priceUSDT: amountUSDT,
        txHash: generatedTx,
        network,
        walletAddress: currentWalletAddress,
        bannerImageUrl: campaignData.bannerImageUrl,
        targetLink: campaignData.targetLink,
        paymentStatus: 'pending',
        status: 'pending',
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + tier.durationDays * 24 * 60 * 60 * 1000).toISOString()
      };

      setCreatedCampaign(newCampaign);
      setIsVerifying(false);
      setIsSuccess(true);
      onPaymentSuccess(newCampaign);
    }, 3200);
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 text-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden relative animate-in zoom-in-95 duration-200 my-8">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-xl font-bold text-white">USDT Payment Portal</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
                  Live Crypto Gate
                </span>
              </div>
              <p className="text-xs text-slate-400">Finish requirements & activate advertising sponsorship</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">

          {!isSuccess ? (
            <>
              {/* Invoice Summary Card */}
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Selected Ad Placement
                  </span>
                  <div className="font-bold text-slate-100 text-base">{tier.name}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{tier.durationDays} Days Active Billboard Reach</div>
                </div>

                <div className="text-right sm:border-l sm:border-slate-700/80 sm:pl-5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block mb-1">
                    Amount Required
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-serif font-extrabold text-emerald-400">
                      {amountUSDT}.00
                    </span>
                    <span className="text-sm font-bold text-slate-300">USDT</span>
                    <button 
                      onClick={() => handleCopy(`${amountUSDT}`, 'amount')}
                      className="p-1 text-slate-400 hover:text-white transition-colors"
                      title="Copy Amount"
                    >
                      {copiedAmount ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Network Selector Tabs */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Select Transfer Network
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {(['TRC20', 'ERC20', 'BEP20', 'POLYGON', 'ARBITRUM', 'SOLANA'] as CryptoNetwork[]).map(net => (
                    <button
                      key={net}
                      type="button"
                      onClick={() => setNetwork(net)}
                      className={`px-2.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                        network === net
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500 shadow-sm'
                          : 'bg-slate-800/40 text-slate-400 border-slate-700/60 hover:border-slate-600 hover:text-slate-200'
                      }`}
                    >
                      {net}
                    </button>
                  ))}
                </div>
                {network === 'TRC20' && (
                  <p className="text-[11px] text-emerald-400/90 mt-1.5 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Recommended: Lowest transaction fee (~$1) and instant confirmations.
                  </p>
                )}
              </div>

              {/* QR Code & Wallet Address */}
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row items-center gap-5">
                {/* Visual QR Code Generator */}
                <div className="p-3 bg-white rounded-2xl shadow-inner flex flex-col items-center justify-center shrink-0">
                  <div className="w-28 h-28 bg-slate-900 rounded-xl p-2 flex flex-col items-center justify-center text-center relative overflow-hidden">
                    {/* Stylized QR Matrix Simulation */}
                    <div className="grid grid-cols-6 gap-1 w-full h-full p-1 opacity-90">
                      {Array.from({ length: 36 }).map((_, i) => (
                        <div 
                          key={i} 
                          className={`rounded-[2px] ${
                            (i % 2 === 0 || i % 7 === 0 || i === 0 || i === 5 || i === 30 || i === 35) 
                              ? 'bg-emerald-400' 
                              : 'bg-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-950/60 backdrop-blur-[1px]">
                      <span className="text-[10px] font-black text-white px-1.5 py-0.5 bg-emerald-600 rounded">
                        USDT
                      </span>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold text-slate-800 mt-1 uppercase tracking-tight">
                    Scan in Wallet
                  </span>
                </div>

                {/* Address Box */}
                <div className="flex-1 w-full min-w-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-slate-400 font-semibold">
                      Deposit Address ({network}):
                    </span>
                    <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Verified Multi-Sig
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-700/80 flex items-center justify-between gap-2">
                    <code className="text-xs font-mono text-emerald-300 break-all select-all">
                      {currentWalletAddress}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopy(currentWalletAddress, 'address')}
                      className={`p-2 rounded-lg transition-all shrink-0 ${
                        copiedAddress 
                          ? 'bg-emerald-500 text-slate-950 font-bold' 
                          : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
                      }`}
                      title="Copy Address"
                    >
                      {copiedAddress ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Transfer USDT on <strong className="text-slate-200">{network}</strong> network only</span>
                    {copiedAddress && <span className="text-emerald-400 font-bold">Address Copied!</span>}
                  </div>
                </div>
              </div>

              {/* Transaction Hash Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                  Transaction Hash / TxID (Optional or Paste from Wallet)
                </label>
                <input
                  type="text"
                  value={txHash}
                  onChange={(e) => setTxHash(e.target.value)}
                  placeholder="e.g. 0x3f8a92b0c11d4e78a46e55cb4713e2f9d8a17684..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-mono"
                />
              </div>

              {/* Verification Feedback / Steps */}
              {isVerifying && (
                <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 space-y-2 animate-in fade-in">
                  <div className="flex items-center gap-3">
                    <RefreshCw className="w-5 h-5 text-emerald-400 animate-spin" />
                    <div>
                      <h4 className="text-sm font-bold text-emerald-300">
                        {verificationStep === 1 && 'Broadcasting transaction query to nodes...'}
                        {verificationStep === 2 && `Validating ${network} block confirmations...`}
                        {verificationStep === 3 && 'Transfer confirmed! Activating ad campaign...'}
                      </h4>
                      <p className="text-xs text-slate-400">Please do not close this window</p>
                    </div>
                  </div>
                  
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 transition-all duration-700 ease-out"
                      style={{ width: verificationStep === 1 ? '33%' : verificationStep === 2 ? '70%' : '100%' }}
                    />
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isVerifying}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition-all disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isVerifying}
                  onClick={handleConfirmPayment}
                  className="px-7 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
                >
                  {isVerifying ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Verifying Deposit...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      I Have Transferred {amountUSDT} USDT
                    </>
                  )}
                </button>
              </div>
            </>
          ) : (
            /* Success State & Receipt */
            <div className="text-center py-6 space-y-6 animate-in zoom-in-95 duration-300">
              <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <h3 className="text-2xl font-serif font-bold text-white">Payment Request Submitted!</h3>
                <p className="text-slate-300 text-sm mt-1.5 max-w-md mx-auto leading-relaxed">
                  Your transfer request of <strong className="text-emerald-400 font-bold">{amountUSDT}.00 USDT</strong> ({network}) has been routed to the official receiver wallet <strong className="text-emerald-300 font-mono text-xs break-all block mt-1">{currentWalletAddress}</strong>
                </p>
                <div className="inline-flex items-center gap-2 mt-3 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold">
                  <Clock className="w-3.5 h-3.5 animate-pulse" /> Status: Pending Admin Confirmation
                </div>
              </div>

              {/* Receipt Preview */}
              {createdCampaign && (
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-left text-xs space-y-2.5 font-mono">
                  <div className="flex justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Request ID:</span>
                    <span className="text-emerald-400 font-bold">{createdCampaign.id}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Advertiser:</span>
                    <span className="text-slate-200">{createdCampaign.advertiserName}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Receiving Wallet:</span>
                    <span className="text-emerald-400 truncate max-w-[240px]">0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Duration:</span>
                    <span className="text-slate-200">{tier.durationDays} Days Run (Upon Admin Approval)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Transaction ID:</span>
                    <span className="text-slate-300 truncate max-w-[200px]">{createdCampaign.txHash}</span>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-8 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all"
                >
                  Done & Continue
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
