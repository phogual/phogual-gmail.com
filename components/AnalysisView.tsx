
import React, { useState, useRef, useEffect } from 'react';
import { AnalysisResult, PersuasionAudit, CharlieMorganInsight, CialdiniInsight } from '../types';
import { PieChart, Pie, Cell, Radar, RadarChart, PolarGrid, PolarAngleAxis } from 'recharts';

interface AnalysisViewProps {
  result: AnalysisResult;
  onReset: () => void;
}

const getDynamicFontSize = (text: string = '', baseSize: number, minSize: number, maxLength: number) => {
  const len = text ? text.length : 0;
  if (len === 0) return `${baseSize}px`;
  if (len < maxLength * 0.4) return `${baseSize * 1.2}px`;
  if (len <= maxLength) return `${baseSize}px`;
  const ratio = Math.max(minSize / baseSize, 1 - (len - maxLength) / (maxLength * 1.5));
  return `${baseSize * ratio}px`;
};

const formatScore = (score: any): number => {
    const num = Number(score);
    if (isNaN(num)) return 0;
    if (num > 0 && num <= 10) return num * 10;
    return num;
};

const ModuleHeader: React.FC<{ title: string; subtitle: string; color: string; bgColor: string }> = ({ title, subtitle, color, bgColor }) => (
    <div className="flex justify-between items-end border-b-2 border-white/10 pb-2 mb-4 shrink-0">
        <div className="flex items-center gap-4">
            <div className={`w-1.5 h-7 ${bgColor} rounded-full`}></div>
            <div className="flex flex-col">
                <h2 className="text-[26px] font-black text-white uppercase tracking-tighter leading-none">{title}</h2>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-1">{subtitle}</span>
            </div>
        </div>
        <div className="flex flex-col items-end">
            <span className={`text-[10px] font-black tracking-[0.2em] uppercase italic ${color}`}>STRATEGIC MODULE</span>
        </div>
    </div>
);

const AuditCard: React.FC<{ audit: PersuasionAudit }> = ({ audit }) => {
    const displayScore = formatScore(audit?.score || 0);
    return (
        <div className="flex flex-col bg-slate-900/40 p-6 rounded-[25px] border border-white/5 relative overflow-hidden h-full shadow-lg">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500/40"></div>
            <div className="flex justify-between items-start mb-3">
                <span className="text-[12px] font-black text-indigo-400 uppercase tracking-tighter">{audit?.principle || "원칙"}</span>
                <div className="flex items-baseline gap-1.5">
                    <span className="text-[11px] font-bold text-slate-500 uppercase italic">점수는</span>
                    <span className="text-2xl font-black text-white italic tracking-tighter">{displayScore}</span>
                    <span className="text-[12px] font-bold text-slate-500">/100</span>
                </div>
            </div>
            <div className="space-y-4 flex-1 flex flex-col justify-center overflow-hidden">
                <div className="flex flex-col gap-1.5">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest border-l-2 border-slate-700 pl-2 leading-none">DETECTED SCRIPT</span>
                    <p className="font-medium italic leading-relaxed pl-2 text-slate-300" style={{ fontSize: getDynamicFontSize(audit?.detectedAction, 14, 10, 70) }}>“{audit?.detectedAction || "분석 내용 없음"}”</p>
                </div>
                <div className="flex flex-col gap-1.5 pt-2.5 border-t border-white/5">
                    <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest border-l-2 border-indigo-800 pl-2 leading-none">REFINEMENT</span>
                    <p className="font-bold leading-snug pl-2 text-white" style={{ fontSize: getDynamicFontSize(audit?.improvement, 17, 12, 90) }}>{audit?.improvement || "개선 방안 준비 중"}</p>
                </div>
            </div>
        </div>
    );
};

const QuestionSubSection: React.FC<{ title: string; questions: string[]; color: string; count: number }> = ({ title, questions, color, count }) => (
    <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center border-b border-white/10 pb-2">
            <h4 className={`text-[18px] font-black uppercase tracking-tighter flex items-center gap-3 ${color}`}>
                <span className={`w-3 h-3 rounded-full ${color.replace('text-', 'bg-')}`}></span> {title}
            </h4>
            <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">{(questions || []).length} Questions</span>
        </div>
        <div className="space-y-4">
            {(questions || []).slice(0, 4).map((q, i) => (
                <div key={i} className="flex gap-4 items-start">
                    <span className={`text-[18px] font-black opacity-40 mt-0.5 shrink-0 ${color}`}>{i + 1}</span>
                    <p className="text-slate-200 font-medium leading-relaxed italic" style={{ fontSize: getDynamicFontSize(q, 17, 13, 110) }}>“{q}”</p>
                </div>
            ))}
            {(!questions || questions.length === 0) && <p className="text-slate-500 italic text-sm">추출된 질문이 없습니다.</p>}
        </div>
    </div>
);

const SpinChart: React.FC<{ counts: any; total: number }> = ({ counts, total }) => (
    <div className="bg-[#0b1018] p-8 rounded-[70px] border border-white/5 relative shadow-2xl shrink-0 flex items-center justify-center">
       <div className="w-[320px] h-[320px] relative">
            <PieChart width={320} height={320}>
                <Pie 
                    data={[
                        { name: 'S', value: counts?.situation || 0 }, 
                        { name: 'P', value: counts?.problem || 0 }, 
                        { name: 'I', value: counts?.implication || 0 }, 
                        { name: 'N', value: counts?.needPayoff || 0 }
                    ]} 
                    innerRadius={75} 
                    outerRadius={105} 
                    paddingAngle={8} 
                    dataKey="value" 
                    stroke="none"
                    isAnimationActive={false}
                    label={({ cx, cy, midAngle, innerRadius, outerRadius, value, name }) => {
                        const RADIAN = Math.PI / 180;
                        const radius = innerRadius + (outerRadius - innerRadius) * 1.35;
                        const x = cx + radius * Math.cos(-midAngle * RADIAN);
                        const y = cy + radius * Math.sin(-midAngle * RADIAN);
                        return (
                            <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" className="font-black italic text-[14px]">
                                {name} ({value})
                            </text>
                        );
                    }}
                    labelLine={{ stroke: '#ffffff20', strokeWidth: 1.5 }}
                >
                    { [0,1,2,3].map((entry, i) => <Cell key={i} fill={['#22d3ee', '#3b82f6', '#8b5cf6', '#ec4899'][i]} />) }
                </Pie>
            </PieChart>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[64px] font-black text-white leading-none tracking-tighter italic">{total}</span>
            <span className="text-[11px] font-black text-slate-500 tracking-[0.4em] uppercase">TOTAL QS</span>
          </div>
       </div>
    </div>
);

export const AnalysisView: React.FC<AnalysisViewProps> = ({ result, onReset }) => {
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);
  const [pdfProgress, setPdfProgress] = useState(0);
  const pageRefs = Array.from({ length: 9 }, () => useRef<HTMLDivElement>(null));
  const [scale, setScale] = useState(1);
  const [editableName, setEditableName] = useState(result?.contactInfo?.name || '분석 대상자');

  useEffect(() => {
    const updateScale = () => {
      const containerWidth = window.innerWidth - 32; 
      setScale(containerWidth < 1131 ? containerWidth / 1131 : 1);
    };
    window.addEventListener('resize', updateScale);
    updateScale();
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  const handleDownloadPDF = async () => {
    const html2canvas = (window as any).html2canvas;
    const jspdfObj = (window as any).jspdf;
    if (!html2canvas || !jspdfObj || isPdfGenerating) {
        if (!html2canvas || !jspdfObj) alert("라이브러리가 아직 로드되지 않았습니다. 잠시 후 시도해 주세요.");
        return;
    }
    
    setIsPdfGenerating(true);
    setPdfProgress(0);
    
    try {
      const pdf = new jspdfObj.jsPDF('l', 'mm', 'a4');
      const originalScrollPos = window.scrollY;
      window.scrollTo(0, 0);

      for (let i = 0; i < pageRefs.length; i++) {
        setPdfProgress(i + 1);
        const element = pageRefs[i].current;
        if (!element) continue;

        await new Promise(r => setTimeout(r, 150)); // 안정적인 렌더링을 위해 대기 시간 소폭 증가
        
        // JPEG 포맷을 위해 scale을 1.8로 소폭 조정하여 선명도와 용량의 타협점 탐색
        const canvas = await html2canvas(element, { 
          scale: 1.8, 
          backgroundColor: '#0b0e14', 
          useCORS: true, 
          width: 1131, 
          height: 800,
          logging: false
        });
        
        if (i > 0) pdf.addPage();
        
        // [용량 최적화 핵심]: PNG 대신 JPEG를 사용하고 퀄리티를 0.7로 설정하여 용량을 90% 이상 감축
        const imgData = canvas.toDataURL('image/jpeg', 0.7);
        pdf.addImage(imgData, 'JPEG', 0, 0, 297, 210, undefined, 'FAST');
      }
      
      pdf.save(`Sales_Diagnosis_${editableName}.pdf`);
      window.scrollTo(0, originalScrollPos);
    } catch (e) { 
        alert("PDF 생성 중 오류가 발생했습니다. 파일 용량을 줄이기 위해 JPEG로 변환하는 중 문제가 발생했을 수 있습니다.");
    } finally { 
        setIsPdfGenerating(false);
        setPdfProgress(0);
    }
  };

  const totalQs = (result?.spinCounts?.situation || 0) + (result?.spinCounts?.problem || 0) + (result?.spinCounts?.implication || 0) + (result?.spinCounts?.needPayoff || 0);

  const PageWrapper = ({ children, index }: React.PropsWithChildren<{ index: number }>) => (
    <div className="flex justify-center w-full mb-10" style={{ height: `${800 * scale}px` }}>
      <div ref={pageRefs[index]} className="bg-[#0b0e14] text-white overflow-hidden shadow-2xl relative flex flex-col origin-top shrink-0" style={{ width: '1131px', height: '800px', transform: `scale(${scale})` }}>
        <div className="flex-1 flex flex-col p-[50px] relative z-10">{children}</div>
        <div className="h-[40px] flex items-center justify-between px-[50px] bg-[#0b1018] border-t border-white/5">
          <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></div><span className="text-[10px] font-black tracking-widest text-slate-500 uppercase">SALES INTELLIGENCE ENGINE V2.0</span></div>
          <span className="text-[10px] font-black tracking-widest text-slate-500 uppercase italic">PAGE {index + 1} / 9</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-[1150px] mx-auto pb-32 px-4">
      <div className="flex justify-between items-center bg-slate-900/95 p-5 rounded-3xl border border-white/10 sticky top-4 z-[500] backdrop-blur-xl mb-16 shadow-2xl">
        <div className="flex flex-col gap-1 w-full max-w-xs">
            <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">분석 대상자</span>
            <input type="text" value={editableName} onChange={(e) => setEditableName(e.target.value)} className="bg-slate-950/50 border border-white/10 rounded-lg px-3 py-1.5 text-sm font-bold text-white outline-none w-full" />
        </div>
        <div className="flex gap-2">
            <button onClick={handleDownloadPDF} disabled={isPdfGenerating} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-black text-white uppercase min-w-[120px]">
              {isPdfGenerating ? `Page ${pdfProgress}/9...` : 'Save PDF'}
            </button>
            <button onClick={onReset} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold text-slate-300 border border-white/10">Close</button>
        </div>
      </div>

      <PageWrapper index={0}>
        <div className="flex justify-between items-start mb-10">
            <div className="flex flex-col">
                <h1 className="text-[72px] font-black text-white leading-[0.85] tracking-tighter italic uppercase">Diagnostic</h1>
                <h1 className="text-[72px] font-black text-indigo-500 leading-[0.85] tracking-tighter italic uppercase">Result</h1>
            </div>
            <div className="text-right flex flex-col items-end pt-2 pr-1">
                <span className="text-[12px] text-slate-500 font-black uppercase tracking-[0.2em] mb-3">Professional Profile</span>
                <div className="bg-[#0f172a]/90 px-12 py-5 rounded-full border-2 border-white/10 text-xl font-black text-white min-w-[320px] flex items-center justify-center min-h-[75px] shadow-2xl">{editableName}</div>
            </div>
        </div>
        <div className="grid grid-cols-12 gap-8 flex-1 items-center">
            <div className="col-span-5 flex justify-center">
                <div className="relative w-[340px] h-[340px] flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-[32px] border-indigo-500/10"></div>
                    <div className="absolute inset-0 rounded-full border-[32px] border-indigo-500 border-t-transparent border-r-transparent transform -rotate-45"></div>
                    <div className="flex flex-col items-center">
                        <span className="text-[110px] font-black text-white leading-none tracking-tighter">{formatScore(result?.spinScore || 0)}</span>
                        <div className="bg-indigo-600 px-6 py-2 rounded-2xl mt-1 shadow-lg"><span className="text-[14px] font-black text-white uppercase tracking-widest">SPIN SCORE</span></div>
                    </div>
                </div>
            </div>
            <div className="col-span-7 flex flex-col gap-6">
                <h3 className="text-[18px] font-black text-indigo-400 uppercase mb-3 flex items-center gap-6"><span className="w-16 h-px bg-indigo-500/30"></span> CORE STRENGTHS</h3>
                <div className="space-y-5">
                    {(result?.strengths || ["준비된 강점 데이터가 없습니다."]).slice(0, 4).map((s, i) => (
                        <div key={i} className="bg-slate-900/40 p-7 rounded-[35px] border border-white/5 flex gap-6 items-center shadow-lg">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center shrink-0">
                                <svg className="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                            </div>
                            <p className="leading-relaxed text-slate-200 font-bold" style={{ fontSize: getDynamicFontSize(s, 20, 15, 80) }}>{s}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </PageWrapper>

      <PageWrapper index={1}>
        <ModuleHeader title="Morgan's Insight" subtitle="System Blueprint & Pain-Gap Analysis" color="text-amber-500" bgColor="bg-amber-500" />
        <div className="grid grid-cols-12 gap-8 flex-1">
            <div className="col-span-7 flex flex-col gap-7 justify-center">
                <div className="bg-slate-900/40 p-10 rounded-[45px] border border-white/5 flex flex-col gap-5 shadow-inner">
                    <h3 className="text-[15px] font-black text-amber-500 uppercase tracking-[0.4em]">심층 고통 분석 (Deep Pain)</h3>
                    <p className="leading-[1.8] text-slate-200 font-medium" style={{ fontSize: getDynamicFontSize(result?.charlieMorganInsight?.deepPain, 20, 15, 230) }}>{result?.charlieMorganInsight?.deepPain || "분석 대기 중"}</p>
                </div>
                <div className="bg-slate-900/40 p-10 rounded-[45px] border border-white/5 flex flex-col gap-5 shadow-inner">
                    <h3 className="text-[15px] font-black text-amber-500 uppercase tracking-[0.4em]">현재와 미래의 격차 (Gap)</h3>
                    <p className="leading-[1.8] text-slate-200 font-medium" style={{ fontSize: getDynamicFontSize(result?.charlieMorganInsight?.gapDefinition, 20, 15, 230) }}>{result?.charlieMorganInsight?.gapDefinition || "격차 데이터 없음"}</p>
                </div>
            </div>
            <div className="col-span-5 flex flex-col gap-10 bg-indigo-950/20 p-10 rounded-[55px] border border-indigo-500/20 shadow-2xl justify-between">
                <div className="flex flex-col gap-6">
                    <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter">The Bridge</h2>
                    <p className="text-white font-bold italic" style={{ fontSize: getDynamicFontSize(result?.charlieMorganInsight?.bridgePositioning, 26, 20, 90) }}>“{result?.charlieMorganInsight?.bridgePositioning || "브릿지 전략 수립 중"}”</p>
                </div>
                <div className="bg-amber-600 p-10 rounded-[35px] shadow-2xl"><p className="text-white font-black text-center italic leading-relaxed uppercase tracking-tight text-[20px]">“당신의 의지는 죄가 없습니다. 시스템을 교체하십시오.”</p></div>
            </div>
        </div>
      </PageWrapper>

      <PageWrapper index={2}>
        <ModuleHeader title="초전설득 5원칙" subtitle="Pre-suasion Logic & 5 Core Trigger Questions" color="text-cyan-400" bgColor="bg-cyan-400" />
        <div className="grid grid-cols-12 gap-6 flex-1 overflow-hidden">
            <div className="col-span-5 flex flex-col gap-5 h-full justify-center">
                <div className="bg-slate-900/60 p-8 rounded-[35px] border border-cyan-400/20 shadow-xl flex flex-col gap-3 h-1/2 justify-center overflow-hidden">
                    <h3 className="text-[12px] font-black text-cyan-400 uppercase tracking-[0.4em] border-l-4 border-cyan-400 pl-3 leading-none mb-1">아키텍처 (Architecture)</h3>
                    <p className="leading-[1.6] text-white font-medium italic" style={{ fontSize: getDynamicFontSize(result?.cialdiniInsight?.preSuasionStrategy, 17, 13, 140) }}>“{result?.cialdiniInsight?.preSuasionStrategy || "전략 수립 중"}”</p>
                </div>
                <div className="bg-slate-900/60 p-8 rounded-[35px] border border-cyan-400/20 shadow-xl flex flex-col gap-3 h-1/2 justify-center overflow-hidden">
                    <h3 className="text-[12px] font-black text-cyan-400 uppercase tracking-[0.4em] border-l-4 border-cyan-400 pl-3 leading-none mb-1">프레이밍 논리 (Framing)</h3>
                    <p className="leading-[1.6] text-white font-medium italic" style={{ fontSize: getDynamicFontSize(result?.cialdiniInsight?.framingLogic, 17, 13, 140) }}>“{result?.cialdiniInsight?.framingLogic || "논리 분석 중"}”</p>
                </div>
            </div>
            <div className="col-span-7 flex flex-col gap-3 justify-center h-full">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] mb-4 pl-2 shrink-0 italic">심리적 점화 5대 원칙 기반 질문</h3>
                <div className="flex flex-col gap-3.5 overflow-hidden justify-center">
                    {(result?.cialdiniInsight?.structuredQuestions || []).slice(0, 5).map((q, i) => (
                        <div key={i} className="bg-slate-900/40 p-5 rounded-[25px] border border-cyan-400/10 flex items-center gap-6 shadow-lg">
                            <div className="w-12 h-12 rounded-2xl bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center shrink-0"><span className="text-cyan-400 font-black text-xl italic">{i+1}</span></div>
                            <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                                <span className="text-[10px] font-black text-cyan-500 uppercase tracking-widest leading-none">{q?.principle || "핵심 기제"}</span>
                                <p className="text-white font-black italic leading-tight" style={{ fontSize: getDynamicFontSize(q?.question, 18, 14, 100) }}>“{q?.question || "질문 없음"}”</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </PageWrapper>

      <PageWrapper index={3}>
        <h2 className="text-[42px] font-black text-white mb-10 italic tracking-tighter uppercase">SPIN 질문: <span className="text-indigo-500">Situation & Problem</span></h2>
        <div className="grid grid-cols-12 gap-12 flex-1 items-center">
            <div className="col-span-5 flex justify-center"><SpinChart counts={result?.spinCounts} total={totalQs} /></div>
            <div className="col-span-7 flex flex-col gap-10">
               <QuestionSubSection title="SITUATION (상황 질문)" questions={result?.spinQuestions?.situation || []} color="text-cyan-400" count={result?.spinCounts?.situation || 0} />
               <QuestionSubSection title="PROBLEM (문제 질문)" questions={result?.spinQuestions?.problem || []} color="text-blue-500" count={result?.spinCounts?.problem || 0} />
            </div>
        </div>
      </PageWrapper>

      <PageWrapper index={4}>
        <h2 className="text-[42px] font-black text-white mb-10 italic tracking-tighter uppercase">SPIN 질문: <span className="text-indigo-500">Implication & Need-Payoff</span></h2>
        <div className="grid grid-cols-12 gap-12 flex-1 items-center">
            <div className="col-span-5 flex justify-center"><SpinChart counts={result?.spinCounts} total={totalQs} /></div>
            <div className="col-span-7 flex flex-col gap-10">
               <QuestionSubSection title="IMPLICATION (시사 질문)" questions={result?.spinQuestions?.implication || []} color="text-violet-500" count={result?.spinCounts?.implication || 0} />
               <QuestionSubSection title="NEED-PAYOFF (해결 질문)" questions={result?.spinQuestions?.needPayoff || []} color="text-pink-500" count={result?.spinCounts?.needPayoff || 0} />
            </div>
        </div>
      </PageWrapper>

      <PageWrapper index={5}>
        <h2 className="text-[42px] font-black text-white italic tracking-tighter mb-10 uppercase">설득의 심리학 6원칙</h2>
        <div className="grid grid-cols-12 gap-8 flex-1">
           <div className="col-span-6 bg-[#0b1018] rounded-[60px] border border-white/5 p-12 flex flex-col items-center shadow-inner justify-center h-full">
              <span className="text-[14px] font-black text-slate-500 uppercase tracking-widest mb-10">PERSUASION PROFILE RADAR</span>
              <div className="w-[460px] h-[460px] flex items-center justify-center">
                  <RadarChart cx="50%" cy="50%" outerRadius="62%" width={460} height={460} data={[
                      { subject: '상호성', A: formatScore(result?.influenceAnalysis?.reciprocity || 0) }, 
                      { subject: '사회적증거', A: formatScore(result?.influenceAnalysis?.socialProof || 0) }, 
                      { subject: '권위', A: formatScore(result?.influenceAnalysis?.authority || 0) }, 
                      { subject: '일관성', A: formatScore(result?.influenceAnalysis?.consistency || 0) }, 
                      { subject: '호감', A: formatScore(result?.influenceAnalysis?.liking || 0) }, 
                      { subject: '희귀성', A: formatScore(result?.influenceAnalysis?.scarcity || 0) }
                  ]}>
                      <PolarGrid stroke="#ffffff15" />
                      <PolarAngleAxis dataKey="subject" tick={{fill: '#94a3b8', fontSize: 16, fontWeight: 900}} />
                      <Radar name="Influence" dataKey="A" stroke="#6366f1" strokeWidth={3} fill="#6366f1" fillOpacity={0.3} isAnimationActive={false} />
                  </RadarChart>
              </div>
           </div>
           <div className="col-span-6 grid grid-cols-1 gap-6">
              {[ 
                { id: 'reciprocity', label: '상호성', score: result?.influenceAnalysis?.reciprocity, desc: '상대가 호의를 느끼게 하여 심리적 보답 의무를 활용했는가.' }, 
                { id: 'socialProof', label: '사회적증거', score: result?.influenceAnalysis?.socialProof, desc: '타인의 행동이나 성공 사례를 통해 신뢰를 구축했는가.' }, 
                { id: 'authority', label: '권위', score: result?.influenceAnalysis?.authority, desc: '전문성이나 지위, 신뢰할 만한 근거를 충분히 제시했는가.' }, 
                { id: 'consistency', label: '일관성', score: result?.influenceAnalysis?.consistency, desc: '작은 합의를 통해 고객 스스로 내뱉은 말에 책임을 지게 했는가.' }, 
                { id: 'liking', label: '호감', score: result?.influenceAnalysis?.liking, desc: '유사성, 칭찬, 협력적 관계 형성을 통해 친밀도를 높였는가.' }, 
                { id: 'scarcity', label: '희귀성', score: result?.influenceAnalysis?.scarcity, desc: '기회나 혜택의 한정성을 강조하여 결단을 촉구했는가.' }
              ].map((item, i) => {
                 const displayScore = formatScore(item.score || 0);
                 return (
                 <div key={i} className="bg-slate-900/40 p-5 rounded-[30px] border border-white/5 flex flex-col gap-2.5 shadow-lg justify-center">
                    <div className="flex justify-between items-center">
                        <span className="text-[20px] font-black text-white">{item.label}</span>
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-[12px] font-bold text-slate-500 uppercase mr-1 italic leading-none">점수는</span>
                            <span className="text-[28px] font-black text-indigo-400 italic leading-none tracking-tighter">{displayScore}</span>
                            <span className="text-[14px] font-black text-slate-500 italic leading-none">/ 100</span>
                        </div>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-indigo-500" style={{ width: `${displayScore}%` }}></div></div>
                 </div>
                 );
              })}
           </div>
        </div>
      </PageWrapper>

      <PageWrapper index={6}>
         <h2 className="text-[42px] font-black text-white italic tracking-tighter mb-10 uppercase">설득의 심리학 6원칙 <span className="text-indigo-500">(PART 1)</span></h2>
         <div className="grid grid-cols-1 gap-8 flex-1 overflow-hidden">
            <div className="grid grid-cols-2 gap-8 h-full">
                {(result?.persuasionAudit || []).slice(0, 2).map((audit, i) => <AuditCard key={i} audit={audit} />)}
                {result?.persuasionAudit && result.persuasionAudit[2] && <div className="col-span-2 h-[240px]"><AuditCard audit={result.persuasionAudit[2]} /></div>}
            </div>
         </div>
      </PageWrapper>

      <PageWrapper index={7}>
         <h2 className="text-[42px] font-black text-white italic tracking-tighter mb-10 uppercase">설득의 심리학 6원칙 <span className="text-indigo-500">(PART 2)</span></h2>
         <div className="grid grid-cols-1 gap-8 flex-1 overflow-hidden">
            <div className="grid grid-cols-2 gap-8 h-full">
                {(result?.persuasionAudit || []).slice(3, 5).map((audit, i) => <AuditCard key={i} audit={audit} />)}
                {result?.persuasionAudit && result.persuasionAudit[5] && <div className="col-span-2 h-[240px]"><AuditCard audit={result.persuasionAudit[5]} /></div>}
            </div>
         </div>
      </PageWrapper>

      <PageWrapper index={8}>
         <div className="grid grid-cols-12 gap-10 flex-1 items-center h-full">
            <div className="col-span-5 flex flex-col gap-8 h-full justify-center">
               <div className="flex items-center gap-8 mb-2"><div className="w-16 h-px bg-amber-500/40"></div><h3 className="text-[26px] font-black text-amber-500 uppercase tracking-tighter">GROWTH POINTS</h3></div>
               <div className="flex flex-col gap-6">
                 {(result?.keyMistakes || ["데이터가 없습니다."]).slice(0, 3).map((mistake, i) => (
                   <div key={i} className="bg-slate-900/40 p-10 rounded-[45px] border border-white/5 flex gap-7 relative overflow-hidden group items-center shadow-2xl">
                      <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center shrink-0 border-2 border-amber-500/20"><svg className="w-7 h-7 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg></div>
                      <div className="flex flex-col gap-2"><span className="text-[11px] font-black text-amber-500/60 uppercase tracking-widest italic">POINT {i+1}</span><p className="text-slate-100 font-bold leading-relaxed" style={{ fontSize: getDynamicFontSize(mistake, 20, 15, 70) }}>{mistake}</p></div>
                   </div>
                 ))}
               </div>
            </div>
            <div className="col-span-7 flex flex-col gap-8 h-full justify-center">
               <div className="flex items-center gap-8 mb-2"><div className="w-16 h-px bg-cyan-400/40"></div><h3 className="text-[26px] font-black text-cyan-400 uppercase tracking-tighter">RECOMMENDED SCRIPTS</h3></div>
               <div className="flex flex-col gap-6">
                 {(result?.betterApproaches || ["권고안이 생성되지 않았습니다."]).slice(0, 3).map((script, i) => (
                   <div key={i} className="bg-cyan-500/5 p-10 rounded-[50px] border-2 border-cyan-500/20 flex flex-col gap-4 shadow-2xl relative">
                      <p className="text-white font-black italic leading-[1.6] pr-12" style={{ fontSize: getDynamicFontSize(script, 22, 16, 100) }}>“{script}”</p>
                      <span className="text-[13px] font-black text-cyan-400 uppercase tracking-[0.3em] text-right border-t border-cyan-500/20 pt-4">TARGET SCRIPT</span>
                   </div>
                 ))}
               </div>
            </div>
         </div>
      </PageWrapper>
    </div>
  );
};
