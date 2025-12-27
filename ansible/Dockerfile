FROM ubuntu:22.04

# Set environment variables to avoid interactive prompts
ENV DEBIAN_FRONTEND=noninteractive
ENV TZ=UTC

# Install Ansible and required tools
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    openssh-client \
    git \
    curl \
    && rm -rf /var/lib/apt/lists/* \
    && pip3 install ansible

# Set working directory
WORKDIR /workspace

# Copy ansible configuration
COPY ansible.cfg ./
COPY inventory/ ./inventory/
COPY playbooks/ ./playbooks/

# Ensure proper SSH configuration
RUN mkdir -p /root/.ssh && \
    chmod 700 /root/.ssh

# Set default command to just run bash (we'll provide commands externally)
CMD ["/bin/bash"]