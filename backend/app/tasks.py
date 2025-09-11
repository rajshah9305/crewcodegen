from crewai import Task
from .agents import CrewCodeGenAgents


class CrewCodeGenTasks:
    def __init__(self):
        self.agents = CrewCodeGenAgents()

    def requirement_analysis_task(self, requirement):
        return Task(
            description=(
                "Analyze the following software requirement and create a "
                f"detailed specification document. Requirement: '{requirement}'"
            ),
            expected_output=(
                "A detailed specification document including features, user "
                "stories, and acceptance criteria."
            ),
            agent=self.agents.product_manager(),
        )

    def architecture_design_task(self, context):
        return Task(
            description=(
                "Based on the specification document, design the software "
                "architecture. This should include the choice of technologies, "
                "database schema, and overall system structure."
            ),
            expected_output=(
                "A comprehensive architecture design document with diagrams "
                "and explanations."
            ),
            agent=self.agents.software_architect(),
            context=context,
        )

    def code_development_task(self, context):
        return Task(
            description=(
                "Implement the software based on the architecture design. "
                "Write clean, efficient, and well-documented code."
            ),
            expected_output=(
                "The complete source code for the application, following the "
                "design and coding standards."
            ),
            agent=self.agents.developer(),
            context=context,
        )

    def code_testing_task(self, context):
        return Task(
            description=(
                "Write comprehensive unit and integration tests for the "
                "generated code to ensure it is bug-free and meets all "
                "requirements."
            ),
            expected_output=(
                "A suite of tests that covers all major functionality and "
                "edge cases."
            ),
            agent=self.agents.qa_tester(),
            context=context,
        )
