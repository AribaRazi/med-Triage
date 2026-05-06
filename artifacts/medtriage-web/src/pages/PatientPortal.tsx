import { useState, useRef, useEffect } from "react";
import { Mic, Keyboard, Camera, Upload, X, Loader2, User, Activity, AlertCircle } from "lucide-react";
import { cn, blobToBase64, fileToBase64 } from "@/lib/utils";
import { useAudioRecorder } from "@/hooks/use-audio-recorder";
import { useSubmitTriage, useTranscribeAudio, useAnalyzeImage } from "@workspace/api-client-react";
import { ReportDisplay } from "@/components/ReportDisplay";
import { motion, AnimatePresence } from "framer-motion";

type Mode = "voice" | "text" | "image";

const QUICK_SYMPTOMS = [
  "Fever", "Chest pain", "Headache", "Nausea", "Shortness of breath", 
  "Fatigue", "Rash", "Dizziness", "Vomiting", "Back pain"
];

export function PatientPortal() {
  // UI State
  const [activeModes, setActiveModes] = useState<Mode[]>(["text"]);
  const [processingStep, setProcessingStep] = useState<0 | 1 | 2 | null>(null);
  
  // Data State
  const [textInput, setTextInput] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [transcriptPreview, setTranscriptPreview] = useState<string | null>(null);
  
  // Patient Details
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [knownConditions, setKnownConditions] = useState("");

  // Hooks
  const { isRecording, recordingTime, formattedTime, audioBlob, startRecording, stopRecording, clearAudio } = useAudioRecorder();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // API Mutations
  const triageMutation = useSubmitTriage();
  const transcribeMutation = useTranscribeAudio();
  const visionMutation = useAnalyzeImage();

  const toggleMode = (mode: Mode) => {
    setActiveModes(prev => 
      prev.includes(mode) 
        ? prev.filter(m => m !== mode) 
        : [...prev, mode]
    );
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    }
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleQuickSymptom = (symptom: string) => {
    const newText = textInput ? `${textInput}, ${symptom}` : symptom;
    setTextInput(newText);
  };

  // Automatically transcribe when recording stops
  useEffect(() => {
    if (audioBlob && !isRecording) {
      const transcribe = async () => {
        setTranscriptPreview("Transcribing audio...");
        try {
          const base64 = await blobToBase64(audioBlob);
          const res = await transcribeMutation.mutateAsync({ data: { audio_base64: base64, mime_type: audioBlob.type } });
          setTranscriptPreview(res.transcript);
        } catch (error) {
          setTranscriptPreview("Failed to transcribe audio. Please try again or type your symptoms.");
          console.error(error);
        }
      };
      transcribe();
    }
  }, [audioBlob, isRecording]);

  const handleSubmit = async () => {
    if (!textInput && !audioBlob && !imageFile) {
      alert("Please provide at least one symptom input (text, voice, or image).");
      return;
    }

    setProcessingStep(0);
    
    try {
      let finalAudioBase64 = null;
      let finalImageBase64 = null;

      // Step 0: Uploads/Transcriptions happening...
      if (audioBlob) {
        finalAudioBase64 = await blobToBase64(audioBlob);
      }
      
      if (imageFile) {
        finalImageBase64 = await fileToBase64(imageFile);
        // Pre-warm the vision model if needed, but the main triage API should handle it based on schema
      }

      setProcessingStep(1);

      // Step 1: Analysing
      await triageMutation.mutateAsync({
        data: {
          text_input: textInput || null,
          audio_base64: finalAudioBase64,
          image_base64: finalImageBase64,
          age: age || null,
          gender: gender || null,
          known_conditions: knownConditions || null
        }
      });

      setProcessingStep(2);

    } catch (error) {
      console.error("Triage failed", error);
      alert("An error occurred during analysis. Please try again.");
      setProcessingStep(null);
    }
  };

  const handleReset = () => {
    triageMutation.reset();
    setTextInput("");
    clearAudio();
    clearImage();
    setTranscriptPreview(null);
    setProcessingStep(null);
    setActiveModes(["text"]);
  };

  const isProcessing = processingStep !== null && processingStep < 2;
  const isComplete = processingStep === 2 && triageMutation.isSuccess && triageMutation.data;

  if (isComplete) {
    return (
      <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 animate-in fade-in zoom-in duration-500">
        <ReportDisplay report={triageMutation.data} onReset={handleReset} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
      
      <div className="mb-8 text-center">
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground mb-3">
          Describe Your Symptoms
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Our AI clinical assistant will analyze your symptoms and provide a preliminary triage report. Please use multiple modes for the best accuracy.
        </p>
      </div>

      <div className="space-y-8">
        {/* Mode Selector */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ModeCard 
            icon={<Keyboard />} 
            title="Type symptoms" 
            active={activeModes.includes("text")} 
            onClick={() => toggleMode("text")} 
          />
          <ModeCard 
            icon={<Mic />} 
            title="Speak symptoms" 
            active={activeModes.includes("voice")} 
            onClick={() => toggleMode("voice")} 
          />
          <ModeCard 
            icon={<Camera />} 
            title="Upload photo" 
            active={activeModes.includes("image")} 
            onClick={() => toggleMode("image")} 
          />
        </div>

        {/* Input Panels */}
        <AnimatePresence>
          <div className="grid gap-6">
            
            {activeModes.includes("text") && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-card border border-border rounded-2xl p-6 shadow-sm overflow-hidden"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Keyboard className="w-5 h-5 text-primary" />
                  <h2 className="font-semibold text-foreground">Text Description</h2>
                </div>
                <textarea
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Describe your symptoms — when did it start, how severe is it (1-10), any related symptoms?"
                  className="w-full h-32 p-4 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none transition-all placeholder:text-muted-foreground/60"
                />
                <div className="mt-4">
                  <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Quick Add</p>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_SYMPTOMS.map(sym => (
                      <button
                        key={sym}
                        onClick={() => handleQuickSymptom(sym)}
                        className={cn(
                          "px-3 py-1.5 text-sm rounded-lg border transition-all duration-200",
                          textInput.includes(sym) 
                            ? "bg-primary text-primary-foreground border-primary" 
                            : "bg-background text-foreground border-border hover:border-primary/50 hover:bg-primary-light"
                        )}
                      >
                        + {sym}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeModes.includes("voice") && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-card border border-border rounded-2xl p-6 shadow-sm overflow-hidden"
              >
                <div className="flex items-center gap-2 mb-6">
                  <Mic className="w-5 h-5 text-primary" />
                  <h2 className="font-semibold text-foreground">Voice Recording</h2>
                </div>
                
                <div className="flex flex-col items-center justify-center p-6 bg-secondary/50 rounded-xl border border-border/50 relative">
                  
                  <button
                    onClick={isRecording ? stopRecording : startRecording}
                    className={cn(
                      "w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg z-10",
                      isRecording 
                        ? "bg-destructive text-destructive-foreground hover:scale-105 animate-pulse" 
                        : "bg-primary text-primary-foreground hover:scale-105 hover:shadow-primary/30"
                    )}
                  >
                    {isRecording ? <div className="w-6 h-6 bg-white rounded-sm" /> : <Mic className="w-8 h-8" />}
                  </button>
                  
                  <div className="mt-4 font-mono text-xl font-medium text-foreground">
                    {isRecording ? formattedTime : (audioBlob ? "Recording saved" : "Ready to record")}
                  </div>

                  {/* Waveform animation */}
                  {isRecording && (
                    <div className="absolute inset-0 overflow-hidden rounded-xl opacity-20 pointer-events-none flex items-center justify-center gap-2">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className="w-3 bg-primary rounded-full animate-waveform" />
                      ))}
                    </div>
                  )}

                </div>

                {transcriptPreview && (
                  <div className="mt-4 p-4 bg-primary-light/50 border border-primary/20 rounded-xl">
                    <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1 flex items-center gap-2">
                      {transcribeMutation.isPending && <Loader2 className="w-3 h-3 animate-spin" />}
                      {transcribeMutation.isPending ? "Transcribing..." : "Transcript Preview"}
                    </p>
                    <p className="text-sm text-foreground">{transcriptPreview}</p>
                  </div>
                )}
                
                <p className="text-center text-xs text-muted-foreground mt-4">Works in English and Hindi. Try speaking naturally.</p>
              </motion.div>
            )}

            {activeModes.includes("image") && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-card border border-border rounded-2xl p-6 shadow-sm overflow-hidden"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Camera className="w-5 h-5 text-primary" />
                  <h2 className="font-semibold text-foreground">Visual Evidence</h2>
                </div>
                
                {!imagePreview ? (
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-primary/30 border-dashed rounded-xl cursor-pointer bg-primary-light/30 hover:bg-primary-light/50 transition-colors">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 text-primary mb-3" />
                      <p className="mb-2 text-sm text-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                      <p className="text-xs text-muted-foreground">PNG, JPG, or JPEG (MAX. 5MB)</p>
                    </div>
                    <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                  </label>
                ) : (
                  <div className="relative inline-block">
                    <img src={imagePreview} alt="Preview" className="h-48 rounded-xl object-cover border border-border shadow-sm" />
                    <button 
                      onClick={clearImage}
                      className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground p-1.5 rounded-full shadow-md hover:scale-110 transition-transform"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </AnimatePresence>

        {/* Patient Details Row */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-primary" />
            <h2 className="font-semibold text-foreground">Patient Profile</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Age</label>
              <input 
                type="number" 
                value={age} 
                onChange={e => setAge(e.target.value)}
                placeholder="Years"
                className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Gender</label>
              <select 
                value={gender} 
                onChange={e => setGender(e.target.value)}
                className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none"
              >
                <option value="">Select...</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Known Conditions (Optional)</label>
              <input 
                type="text" 
                value={knownConditions} 
                onChange={e => setKnownConditions(e.target.value)}
                placeholder="e.g. Asthma, Hypertension, Diabetes"
                className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>
          </div>
        </div>

        {/* Processing Stepper */}
        {isProcessing && (
          <div className="bg-secondary/50 rounded-xl p-6 border border-border">
            <div className="flex items-center justify-between relative">
              <div className="absolute top-1/2 left-0 w-full h-0.5 bg-border -z-10" />
              <StepItem label="Input Processing" active={processingStep === 0} completed={processingStep > 0} />
              <StepItem label="AI Analysis" active={processingStep === 1} completed={processingStep > 1} />
              <StepItem label="Generating Report" active={processingStep === 2} completed={processingStep === 2} />
            </div>
          </div>
        )}

        {/* Submit Action */}
        <button
          onClick={handleSubmit}
          disabled={isProcessing || activeModes.length === 0 || (!textInput && !audioBlob && !imageFile)}
          className="w-full py-4 rounded-xl font-bold text-lg bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transition-all duration-200 flex items-center justify-center gap-2"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              Processing Assessment...
            </>
          ) : (
            <>
              Analyse Symptoms
              <Activity className="w-5 h-5 ml-1" />
            </>
          )}
        </button>

      </div>
    </div>
  );
}

function ModeCard({ icon, title, active, onClick }: { icon: React.ReactNode, title: string, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all duration-200 group",
        active 
          ? "bg-primary-light/40 border-primary shadow-sm" 
          : "bg-card border-border hover:border-primary/40 hover:bg-secondary"
      )}
    >
      <div className={cn(
        "p-3 rounded-full mb-3 transition-colors",
        active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground group-hover:text-primary"
      )}>
        {icon}
      </div>
      <span className={cn("font-semibold", active ? "text-primary" : "text-foreground")}>{title}</span>
    </button>
  );
}

function StepItem({ label, active, completed }: { label: string, active: boolean, completed: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 bg-secondary/50 px-2">
      <div className={cn(
        "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300",
        completed ? "bg-primary border-primary text-primary-foreground" : 
        active ? "bg-background border-primary text-primary shadow-[0_0_0_4px_rgba(11,110,110,0.1)] animate-pulse" : 
        "bg-background border-muted-foreground/30 text-muted-foreground"
      )}>
        {completed ? "✓" : <div className={cn("w-2 h-2 rounded-full", active ? "bg-primary" : "bg-transparent")} />}
      </div>
      <span className={cn(
        "text-xs font-semibold whitespace-nowrap",
        active || completed ? "text-foreground" : "text-muted-foreground"
      )}>
        {label}
      </span>
    </div>
  );
}
