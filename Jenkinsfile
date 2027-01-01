pipeline {
    agent any
    tools {
        nodejs 'NodeJS'
    }
    environment{
        DOCKERHUB_CREDENTIALS=credentials('docker-token')
        SLACK_CREDENTIALS=credentials('slackToken')

    }

    stages {
        stage('Install Dependencies') {
            steps {
                sh 'npm install'
            }
        }
        stage('Test') {
            steps {
                sh 'npm run test'
            }
        }
        stage('SonarQube') {
            environment {
                SCANNER_HOME = tool 'sonarScanner'
            }
            steps {
                withSonarQubeEnv('sonarQube') {
                    sh '$SCANNER_HOME/bin/sonar-scanner -Dsonar.projectKey=backend-App -Dsonar.sources=.'
                }
            }
        }
        stage('Quality Gate') {
           steps {
                timeout(time: 5, unit: 'MINUTES') {
                      waitForQualityGate abortPipeline: true
                }
            }
        }
        stage('Build') {
            steps {
                sh "docker build -t azizbenothmen2/Appbackend ."
            }
        }
        stage('login') {
            steps {
                sh 'echo $DOCKERHUB_CREDENTIALS_PSW | docker login -u $DOCKERHUB_CREDENTIALS_USR --password-stdin'
            }
        }
        stage('push') {
            steps {
                sh "docker push azizbenothmen2/Appbackend"
            }
        }
        
        
        
    }
    post{
        success {
        echo "pipeline réussi"
        sh """
            curl -X POST https://slack.com/api/chat.postMessage \
              -H "Authorization: Bearer \$SLACK_CREDENTIALS_PSW" \
              -H "Content-Type: application/json; charset=utf-8" \
              -d "{
                \\"channel\\": \\"testapi\\",
                \\"attachments\\": [{
                  \\"color\\": \\"#36a64f\\",
                  \\"title\\": \\":white_check_mark: Pipeline Succeeded\\",
                  \\"text\\": \\"Deployment of  BackendApp completed successfully.\\",
                  \\"footer\\": \\"Jenkins CI/CD\\"
                }]
              }"
        """
        
    }
        failure {
        echo "Pipeline échoué"
        sh """
            curl -X POST https://slack.com/api/chat.postMessage \
              -H "Authorization: Bearer \$SLACK_CREDENTIALS_PSW" \
              -H "Content-Type: application/json; charset=utf-8" \
              -d "{
                \\"channel\\": \\"testapi\\",
                \\"attachments\\": [{
                  \\"color\\": \\"#e01e5a\\",
                  \\"title\\": \\":x: Pipeline Failed\\",
                  \\"text\\": \\"Deployment of  BackendApp has failed.\\",
                  \\"footer\\": \\"Jenkins CI/CD\\"
                }]
              }"
        """
    }
    always{
            sh 'docker logout'
        }
    }
}