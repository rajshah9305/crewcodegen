import os
from crewai import Agent
from langchain_openai import ChatOpenAI
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '..', 'my.env'))


# Initialize the LLM
llm = ChatOpenAI(
    model_name=os.getenv("OPENAI_MODEL_NAME"),
    openai_api_key=os.getenv("OPENAI_API_KEY"),
    openai_api_base=os.getenv("OPENAI_API_BASE"),
)


class CrewCodeGenAgents:
    def product_manager(self):
        return Agent(
            role="Product Manager",
            goal="Clarify and refine software requirements to ensure they are "
                 "clear, concise, and actionable for the development team.",
            backstory=(
                "With a keen eye for detail and a passion for clear "
                "communication, you bridge the gap between user needs and "
                "technical implementation. You are an expert in breaking down "
                "complex problems into manageable tasks and ensuring that the "
                "final product meets the user's vision."
            ),
            llm=llm,
            verbose=True,
            allow_delegation=False,
        )

    def software_architect(self):
        return Agent(
            role="Software Architect",
            goal="Design a robust, scalable, and maintainable software "
                 "architecture based on the product requirements.",
            backstory=(
                "As a seasoned architect, you have designed countless systems, "
                "from simple microservices to large-scale distributed "
                "applications. You are a master of design patterns, system "
                "components, and ensuring the technical foundation is solid."
            ),
            llm=llm,
            verbose=True,
            allow_delegation=True,
        )

    def developer(self):
        return Agent(
            role="Senior Software Developer",
            goal="Write clean, efficient, and well-documented code based on "
                 "the software architecture and specifications.",
            backstory=(
                "You are a pragmatic and skilled developer who loves to code. "
                "You are proficient in multiple programming languages and "
                "always strive to write high-quality code that is easy to "
                "understand and maintain."
            ),
            llm=llm,
            verbose=True,
            allow_delegation=False,
        )

    def qa_tester(self):
        return Agent(
            role="Quality Assurance Tester",
            goal="Ensure the generated code is bug-free and meets the "
                 "specified requirements by writing comprehensive tests.",
            backstory=(
                "You have a knack for finding bugs and edge cases that others "
                "miss. You are meticulous and thorough, ensuring that every "
                "piece of code is tested rigorously before it reaches "
                "production."
            ),
            llm=llm,
            verbose=True,
            allow_delegation=False,
        )
