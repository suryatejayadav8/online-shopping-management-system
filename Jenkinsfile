pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '15'))
    }

    tools {
        maven 'Maven-3.9.9'
    }

    environment {
        PROJECT_NAME      = 'OnlineShopping-CI-CD'
        SONAR_PROJECT_KEY = 'online-shopping-management-system'
        BACKEND_IMAGE     = 'osm-backend'
        FRONTEND_IMAGE    = 'osm-frontend'
        IMAGE_TAG         = "${env.BUILD_NUMBER}"
        NODE_IMAGE        = 'node:22-alpine'
    }

    stages {
        stage('1. Checkout') {
            steps {
                checkout scm
                echo "Checked out branch ${env.GIT_BRANCH ?: 'main'} at commit ${env.GIT_COMMIT ?: 'local'}"
            }
        }

        stage('2. Frontend Dependency Installation') {
            steps {
                sh '''
                  if command -v npm >/dev/null 2>&1; then
                    cd frontend && npm ci
                  else
                    docker run --rm --volumes-from jenkins -w "${WORKSPACE}/frontend" "${NODE_IMAGE}" npm ci
                  fi
                '''
            }
        }

        stage('3. Frontend Linting') {
            steps {
                sh '''
                  if command -v npm >/dev/null 2>&1; then
                    cd frontend && npm run lint
                  else
                    docker run --rm --volumes-from jenkins -w "${WORKSPACE}/frontend" "${NODE_IMAGE}" npm run lint
                  fi
                '''
            }
        }

        stage('4. Frontend Unit Tests & Build') {
            steps {
                sh '''
                  if command -v npm >/dev/null 2>&1; then
                    cd frontend && npm run test && npm run build
                  else
                    docker run --rm --volumes-from jenkins -w "${WORKSPACE}/frontend" "${NODE_IMAGE}" sh -c "npm run test && npm run build"
                  fi
                '''
            }
        }

        stage('5. Backend Build Validation') {
            steps {
                dir('backend') {
                    sh 'mvn clean compile test-compile -B'
                }
            }
        }

        stage('6. Backend Unit Tests') {
            steps {
                dir('backend') {
                    sh 'mvn test -B'
                }
            }
            post {
                always {
                    junit allowEmptyResults: false, testResults: 'backend/target/surefire-reports/*.xml'
                }
            }
        }

        stage('7. Backend Integration Tests & JaCoCo') {
            steps {
                dir('backend') {
                    sh 'mvn verify -DskipUnitTests=true -B'
                }
            }
            post {
                always {
                    junit allowEmptyResults: false, testResults: 'backend/target/failsafe-reports/*.xml'
                }
            }
        }

        stage('8. SonarQube Analysis') {
            steps {
                withCredentials([string(credentialsId: 'online-shopping-sonar-token', variable: 'SONAR_AUTH_TOKEN')]) {
                    withSonarQubeEnv('OnlineShoppingSonarQube') {
                        dir('backend') {
                            sh '''
                              mvn sonar:sonar \
                                -Dsonar.projectKey=${SONAR_PROJECT_KEY} \
                                -Dsonar.host.url=${SONAR_HOST_URL} \
                                -Dsonar.token=${SONAR_AUTH_TOKEN} \
                                -B
                            '''
                        }
                    }
                }
            }
        }

        stage('9. SonarQube Quality Gate') {
            steps {
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        stage('10. Docker Image Build') {
            steps {
                sh "docker build -t ${BACKEND_IMAGE}:${IMAGE_TAG} -t ${BACKEND_IMAGE}:latest ./backend"
                sh "docker build -t ${FRONTEND_IMAGE}:${IMAGE_TAG} -t ${FRONTEND_IMAGE}:latest ./frontend"
            }
        }

        stage('11. Docker Image Validation') {
            steps {
                sh '''
                  set -e
                  docker image inspect "${BACKEND_IMAGE}:${IMAGE_TAG}" >/dev/null
                  docker image inspect "${FRONTEND_IMAGE}:${IMAGE_TAG}" >/dev/null
                  docker run --rm --entrypoint java "${BACKEND_IMAGE}:${IMAGE_TAG}" -version
                  docker run --rm --entrypoint test "${BACKEND_IMAGE}:${IMAGE_TAG}" -f /app/app.jar
                  docker run --rm --add-host=osm-backend:127.0.0.1 --entrypoint nginx "${FRONTEND_IMAGE}:${IMAGE_TAG}" -t
                  docker run --rm --entrypoint test "${FRONTEND_IMAGE}:${IMAGE_TAG}" -f /usr/share/nginx/html/index.html
                  if docker compose version >/dev/null 2>&1; then
                    docker compose -f docker/docker-compose.yml config -q
                  fi
                '''
            }
        }
    }

    post {
        success {
            echo "CI Pipeline ${PROJECT_NAME} #${BUILD_NUMBER} completed successfully (tests, SonarQube, Docker build & validation)."
        }
        failure {
            echo "CI Pipeline ${PROJECT_NAME} #${BUILD_NUMBER} failed."
        }
    }
}
