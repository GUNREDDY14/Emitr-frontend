import { useState } from "react";
import { PhysicianHeader } from "@/components/PhysicianHeader";
import { TranscriptInput } from "@/components/TranscriptInput";
import { ResultsDisplay } from "@/components/ResultsDisplay";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface AnalysisResult {
  medicalSummary?: {
    patient_name: string;
    symptoms: string[];
    diagnosis: string;
    treatment: string[];
    current_status: string;
    prognosis: string;
  };
  sentimentAnalysis?: {
    sentiment: string;
    intent: string;
    confidence: number;
  };
  soapNote?: {
    subjective: {
      chief_complaint: string;
      history_of_present_illness: string;
    };
    objective: {
      physical_exam: string;
      observations: string;
    };
    assessment: {
      diagnosis: string;
      severity: string;
    };
    plan: {
      treatment: string;
      follow_up: string;
    };
  };
}

const Index = () => {
  const [transcript, setTranscript] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<AnalysisResult | null>(null);
  const { toast } = useToast();

  const processTranscript = async () => {
    if (!transcript.trim()) {
      toast({
        title: "No transcript provided",
        description: "Please enter a medical transcript to analyze.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setResults(null);

    try {
      // Parallel processing of all three analysis types
      const [medicalSummaryResponse, sentimentResponse, soapResponse] = await Promise.all([
        supabase.functions.invoke('medical-analysis', {
          body: { transcript, analysisType: 'medical_summary' }
        }),
        supabase.functions.invoke('medical-analysis', {
          body: { transcript, analysisType: 'sentiment_analysis' }
        }),
        supabase.functions.invoke('medical-analysis', {
          body: { transcript, analysisType: 'soap_notes' }
        })
      ]);

      // Check for errors in any of the responses
      if (medicalSummaryResponse.error) throw new Error(medicalSummaryResponse.error.message);
      if (sentimentResponse.error) throw new Error(sentimentResponse.error.message);
      if (soapResponse.error) throw new Error(soapResponse.error.message);

      const combinedResults: AnalysisResult = {
        medicalSummary: medicalSummaryResponse.data?.result,
        sentimentAnalysis: sentimentResponse.data?.result,
        soapNote: soapResponse.data?.result,
      };

      setResults(combinedResults);
      
      toast({
        title: "Analysis complete",
        description: "Medical transcript has been successfully analyzed.",
      });

    } catch (error) {
      console.error('Analysis error:', error);
      toast({
        title: "Analysis failed",
        description: error instanceof Error ? error.message : "Failed to analyze transcript. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <PhysicianHeader />
      
      <main className="container mx-auto px-4 py-8 space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold text-medical-primary">
            AI-Powered Medical Transcription Analysis
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Transform physician-patient conversations into structured medical data with advanced NLP analysis, 
            sentiment detection, and automated SOAP note generation.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <TranscriptInput
              transcript={transcript}
              setTranscript={setTranscript}
              onProcessTranscript={processTranscript}
              isProcessing={isProcessing}
            />
          </div>
          
          <div>
            <ResultsDisplay
              results={results}
              isLoading={isProcessing}
            />
          </div>
        </div>

        {/* Feature Overview */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6 bg-medical-surface-elevated rounded-lg border border-border/30 shadow-medical-sm">
            <div className="w-12 h-12 bg-medical-accent-light rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-medical-primary font-bold text-xl">1</span>
            </div>
            <h3 className="font-semibold text-medical-primary mb-2">Medical NLP Extraction</h3>
            <p className="text-sm text-muted-foreground">
              Advanced named entity recognition to extract symptoms, treatments, diagnoses, and prognosis from conversations.
            </p>
          </div>
          
          <div className="text-center p-6 bg-medical-surface-elevated rounded-lg border border-border/30 shadow-medical-sm">
            <div className="w-12 h-12 bg-medical-accent-light rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-medical-primary font-bold text-xl">2</span>
            </div>
            <h3 className="font-semibold text-medical-primary mb-2">Sentiment & Intent Analysis</h3>
            <p className="text-sm text-muted-foreground">
              AI-powered analysis of patient emotional state and communication intent for better healthcare understanding.
            </p>
          </div>
          
          <div className="text-center p-6 bg-medical-surface-elevated rounded-lg border border-border/30 shadow-medical-sm">
            <div className="w-12 h-12 bg-medical-accent-light rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-medical-primary font-bold text-xl">3</span>
            </div>
            <h3 className="font-semibold text-medical-primary mb-2">SOAP Note Generation</h3>
            <p className="text-sm text-muted-foreground">
              Automated generation of structured SOAP notes following clinical documentation standards.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;