#!/bin/bash
cd ~/tools/web; N=$PWD/nss; export LD_LIBRARY_PATH=$(find $N -type d | tr '\n' ':'); exec node play.mjs "$@"
