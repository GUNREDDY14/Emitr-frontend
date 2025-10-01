// API service for Physician Notetaker backend integration
const API_BASE_URL = 'http://127.0.0.1:8000';

// Types for API requests and responses
export interface HealthCheckResponse {
  message: string;
}

// 1. Transcription Router Types
export interface TranscriptRequest {
  text: string;
  patient_name?: string;
  metadata?: object;
}

export interface TranscriptResponse {
  conversation_id: number;
  transcript: string;
  entities: any;
  summary: {
    Patient_Name?: string;
    Symptoms: string[];
    Diagnosis: string;
    Treatment: string[];
    Current_Status: string;
    Prognosis: string;
  };
  soap_note: {
    Subjective: {
      Chief_Complaint: string;
      History_of_Present_Illness: string;
    };
    Objective: {
      Physical_Exam: string;
      Observations: string;
    };
    Assessment: {
      Diagnosis: string;
      Severity: string;
    };
    Plan: {
      Treatment: string[];
      Follow_Up: string;
    };
  };
}

// 2. Medical NLP Router Types
export interface MedicalTranscriptRequest {
  text: string;
  patient_name?: string;
  metadata?: object;
}

export interface MedicalSummaryResponse {
  Patient_Name: string;
  Symptoms: string[];
  Diagnosis: string;
  Treatment: string[];
  Current_Status: string;
  Prognosis: string;
}

export interface MedicalEntitiesResponse {
  success: boolean;
  entities: any;
  extraction_methods: string[];
}

// 3. Summarization Router Types
export interface SummarizeRequest {
  text: string;
}

export interface SummarizeResponse {
  summary: any;
}

// 4. Sentiment Router Types
export interface SentimentRequest {
  text: string;
}

export interface SentimentResponse {
  Sentiment: string;
  Intent: string;
  confidence?: number;
  analysis_method?: string;
}

export interface SentimentUtteranceResponse {
  Sentiment: string;
  Intent: string;
  analysis_method: string;
}

// 5. SOAP Router Types
export interface SOAPRequest {
  text: string;
}

export interface SOAPResponse {
  soap: any;
}

class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public response?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Generic API call function
async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorData.message || errorMessage;
      } catch {
        // If response is not JSON, use default error message
      }
      throw new ApiError(errorMessage, response.status);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    
    // Handle network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new ApiError('Network error: Unable to connect to the backend server. Please ensure the backend is running on http://127.0.0.1:8000');
    }
    
    throw new ApiError(error instanceof Error ? error.message : 'Unknown error occurred');
  }
}

// API service functions
export const apiService = {
  // Root endpoint - Health check
  async healthCheck(): Promise<HealthCheckResponse> {
    return apiCall<HealthCheckResponse>('/');
  },

  // 1. Transcription Router
  async processTranscription(request: TranscriptRequest): Promise<TranscriptResponse> {
    return apiCall<TranscriptResponse>('/transcription/process', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  // 2. Medical NLP Router
  async summarizeMedicalTranscript(request: MedicalTranscriptRequest): Promise<MedicalSummaryResponse> {
    return apiCall<MedicalSummaryResponse>('/medical-nlp/summarize', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  async extractMedicalEntities(request: MedicalTranscriptRequest): Promise<MedicalEntitiesResponse> {
    return apiCall<MedicalEntitiesResponse>('/medical-nlp/extract-entities', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  // 3. Summarization Router
  async summarizeText(request: SummarizeRequest): Promise<SummarizeResponse> {
    return apiCall<SummarizeResponse>('/summarization/summarize', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  // 4. Sentiment Router
  async analyzeSentiment(request: SentimentRequest): Promise<SentimentResponse> {
    return apiCall<SentimentResponse>('/sentiment/analyze', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  async analyzeSentimentUtterance(request: SentimentRequest): Promise<SentimentUtteranceResponse> {
    return apiCall<SentimentUtteranceResponse>('/sentiment/analyze-utterance', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  // 5. SOAP Router
  async generateSOAPNote(request: SOAPRequest): Promise<SOAPResponse> {
    return apiCall<SOAPResponse>('/soap/generate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  // Convenience methods for backward compatibility and common use cases
  async processCompleteAnalysis(text: string, patientName?: string, metadata?: object): Promise<TranscriptResponse> {
    return this.processTranscription({ text, patient_name: patientName, metadata });
  },

  // Individual processing functions for specific analysis types
  async processIndividualAnalyses(text: string, patientName?: string, metadata?: object) {
    const request = { text, patient_name: patientName, metadata };
    
    const [summary, sentiment, soap, entities] = await Promise.all([
      this.summarizeText({ text }),
      this.analyzeSentiment({ text }),
      this.generateSOAPNote({ text }),
      this.extractMedicalEntities(request),
    ]);

    return {
      summary,
      sentiment,
      soap,
      entities,
    };
  },

  // Medical NLP specific processing
  async processMedicalNLP(text: string, patientName?: string, metadata?: object) {
    const request = { text, patient_name: patientName, metadata };
    
    const [summary, entities] = await Promise.all([
      this.summarizeMedicalTranscript(request),
      this.extractMedicalEntities(request),
    ]);

    return {
      summary,
      entities,
    };
  },
};

// Export the ApiError class for error handling
export { ApiError };
