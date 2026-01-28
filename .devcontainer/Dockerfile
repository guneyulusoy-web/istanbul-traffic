FROM mcr.microsoft.com/devcontainers/base:ubuntu

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update \
 && apt-get install -y curl ca-certificates git build-essential python3 python3-pip \
 && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
 && apt-get install -y nodejs \
 && apt-get clean \
 && rm -rf /var/lib/apt/lists/*

ARG USERNAME=vscode
ARG USER_UID=1000
ARG USER_GID=$USER_UID

RUN groupadd --gid $USER_GID $USERNAME || true \
 && useradd -s /bin/bash --uid $USER_UID --gid $USER_GID -m $USERNAME || true \
 && mkdir -p /home/$USERNAME/.local/bin \
 && chown -R $USERNAME:$USERNAME /home/$USERNAME

USER $USERNAME
