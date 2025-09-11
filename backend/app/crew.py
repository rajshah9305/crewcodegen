from crewai import Crew, Process
from .agents import CrewCodeGenAgents
from .tasks import CrewCodeGenTasks


class CodeGenerationCrew:
    def __init__(self, requirement):
        self.requirement = requirement
        self.agents = CrewCodeGenAgents()
        self.tasks = CrewCodeGenTasks()

    def run(self):
        # Instantiate agents
        product_manager = self.agents.product_manager()
        software_architect = self.agents.software_architect()
        developer = self.agents.developer()
        qa_tester = self.agents.qa_tester()

        # Instantiate tasks
        req_analysis = self.tasks.requirement_analysis_task(self.requirement)
        arch_design = self.tasks.architecture_design_task(context=[req_analysis])
        code_dev = self.tasks.code_development_task(context=[arch_design])
        test_dev = self.tasks.code_testing_task(context=[code_dev])

        # Assemble the crew
        crew = Crew(
            agents=[product_manager, software_architect, developer, qa_tester],
            tasks=[req_analysis, arch_design, code_dev, test_dev],
            process=Process.sequential,
            verbose=True,
        )

        result = crew.kickoff()
        return result
