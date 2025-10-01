import { useState, useEffect } from "react";
import { PhysicianHeader } from "@/components/PhysicianHeader";
import { TranscriptInput } from "@/components/TranscriptInput";
import { ResultsDisplay } from "@/components/ResultsDisplay";
import { apiService, ApiError } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

// Import API test utility for development
import '@/utils/api-test';

interface AnalysisResult {
  conversation_id?: string;
  entities?: any;
  medicalSummary?: {
    chief_complaint: string;
    diagnosis: string;
    treatment: string[];
    current_status: string;
    prognosis: string;
  };
  sentimentAnalysis?: {
    sentiment: 'Anxious' | 'Neutral' | 'Reassured';
    intent: string[];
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
  const [backendStatus, setBackendStatus] = useState<'checking' | 'connected' | 'error'>('checking');
  const { toast } = useToast();

  // Health check on component mount
  useEffect(() => {
    checkBackendHealth();
  }, []);

  const checkBackendHealth = async () => {
    try {
      await apiService.healthCheck();
      setBackendStatus('connected');
    } catch (error) {
      setBackendStatus('error');
      console.error('Backend health check failed:', error);
      
      // Show toast notification for backend connection issues
      toast({
        title: "Backend Connection Failed",
        description: "Unable to connect to backend server. Please ensure it's running on http://127.0.0.1:8000",
        variant: "destructive",
      });
    }
  };

  const retryConnection = () => {
    setBackendStatus('checking');
    checkBackendHealth();
  };

  const processTranscript = async (patientName?: string, metadata?: object) => {
    if (!transcript.trim()) {
      toast({
        title: "No transcript provided",
        description: "Please enter a medical transcript to analyze.",
        variant: "destructive",
      });
      return;
    }

    if (backendStatus !== 'connected') {
      toast({
        title: "Backend not available",
        description: "Please ensure the backend server is running on http://127.0.0.1:8000",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setResults(null);

    try {
      // Use the main processing endpoint for complete analysis
      const response = await apiService.processCompleteAnalysis(transcript, patientName, metadata);
      
      const combinedResults: AnalysisResult = {
        conversation_id: response.conversation_id.toString(),
        entities: response.entities,
        medicalSummary: {
          chief_complaint: response.summary.Symptoms?.join(', ') || 'Not specified',
          diagnosis: response.summary.Diagnosis,
          treatment: response.summary.Treatment,
          current_status: response.summary.Current_Status,
          prognosis: response.summary.Prognosis,
        },
        sentimentAnalysis: {
          sentiment: 'Neutral', // This would come from sentiment analysis
          intent: ['Medical consultation'] // This would come from intent analysis
        },
        soapNote: {
          subjective: {
            chief_complaint: response.soap_note.Subjective.Chief_Complaint,
            history_of_present_illness: response.soap_note.Subjective.History_of_Present_Illness,
          },
          objective: {
            physical_exam: response.soap_note.Objective.Physical_Exam,
            observations: response.soap_note.Objective.Observations,
          },
          assessment: {
            diagnosis: response.soap_note.Assessment.Diagnosis,
            severity: response.soap_note.Assessment.Severity,
          },
          plan: {
            treatment: response.soap_note.Plan.Treatment.join(', '),
            follow_up: response.soap_note.Plan.Follow_Up,
          },
        },
      };

      setResults(combinedResults);
      
      toast({
        title: "Analysis complete",
        description: "Medical transcript has been successfully analyzed.",
      });

    } catch (error) {
      console.error('Analysis error:', error);
      
      let errorMessage = "Failed to analyze transcript. Please try again.";
      
      if (error instanceof ApiError) {
        if (error.status === 0 || error.message.includes('Network error')) {
          errorMessage = "Cannot connect to backend server. Please ensure it's running on http://127.0.0.1:8000";
          setBackendStatus('error');
        } else {
          errorMessage = error.message;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      toast({
        title: "Analysis failed",
        description: errorMessage,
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
          
          {/* Backend Status Indicator */}
          <div className="flex justify-center">
            {backendStatus === 'checking' && (
              <div className="flex items-center gap-2 text-amber-600">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-amber-600 border-t-transparent"></div>
                <span className="text-sm">Checking backend connection...</span>
              </div>
            )}
            {backendStatus === 'connected' && (
              <div className="flex items-center gap-2 text-green-600">
                <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                <span className="text-sm">Backend connected</span>
              </div>
            )}
            {backendStatus === 'error' && (
              <div className="flex items-center gap-2 text-red-600">
                <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                <span className="text-sm">Backend connection failed</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={retryConnection}
                  className="ml-2 h-6 px-2 text-xs"
                >
                  <RefreshCw className="h-3 w-3 mr-1" />
                  Retry
                </Button>
              </div>
            )}
          </div>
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