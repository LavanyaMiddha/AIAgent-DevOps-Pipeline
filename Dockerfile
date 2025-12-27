FROM python:3-alpine

RUN apk add --update --no-cache \
    ansible \
    bash \
    openssh \
    rsync \
    docker-cli \
    py3-pip \
    git \
    && rm -rf /var/cache/apk/*

WORKDIR /llm-app-ansible

ENTRYPOINT []
CMD ["/bin/bash"]