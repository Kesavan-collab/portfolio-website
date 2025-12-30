import os
from langchain.document_loaders import TextLoader
from langchain.text_splitter import CharacterTextSplitter
from langchain.embeddings import OpenAIEmbeddings
from langchain.vectorstores import Chroma
from langchain.chains import RetrievalQA
from langchain.llms import OpenAI
from langchain.chat_models import ChatOpenAI

# Global variable to hold the QA chain
qa_chain = None

def initialize_rag():
    global qa_chain
    
    # Check for API Key
    if not os.getenv("OPENAI_API_KEY"):
        print("OPENAI_API_KEY not found. RAG initialization skipped.")
        return

    try:
        # 1. Load Data
        loader = TextLoader("data.txt")
        documents = loader.load()

        # 2. Split Data
        text_splitter = CharacterTextSplitter(chunk_size=1000, chunk_overlap=0)
        texts = text_splitter.split_documents(documents)

        # 3. Create Embeddings & Vector Store
        embeddings = OpenAIEmbeddings()
        db = Chroma.from_documents(texts, embeddings)

        # 4. Create Retrieval Chain
        retriever = db.as_retriever(search_type="similarity", search_kwargs={"k": 2})
        llm = ChatOpenAI(model_name="gpt-3.5-turbo", temperature=0.7)
        
        qa_chain = RetrievalQA.from_chain_type(
            llm=llm, 
            chain_type="stuff", 
            retriever=retriever
        )
        print("RAG System Initialized Successfully.")
        
    except Exception as e:
        print(f"Error initializing RAG: {e}")

def get_answer(query):
    if not qa_chain:
        initialize_rag()
    
    if qa_chain:
        return qa_chain.run(query)
    else:
        return "RAG System is not initialized. Please checks logs/API keys."

# Initialize on module load (o lazy load)
# initialize_rag()
