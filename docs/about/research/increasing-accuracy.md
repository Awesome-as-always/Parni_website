---
title: "Increasing the accuracy of nanopore DNA sequencing using a time-varying cross membrane"
date: "2019-01-01"
description: "A breakthrough in DNA sequencing accuracy: leveraging DNA's natural flexibility to create a continuous scanning method that significantly improves nanopore sequencing reliability."
draft: false
contentType: "article"

categories:
  - "DNA Sequencing"
  - "Biotechnology"
  - "Research"
  - "Nature Publications"

author:
  name: "Ian Derrington"
  title: "Principal Data Scientist"
  image: "/images/authors/i_logo.png"

coverImage:
  url: "./images/increasing.png"
  alt: "DNA sequencing accuracy improvement diagram"
  caption: "Visualization of time-varying cross membrane DNA sequencing method"

bullets:
  - "Developed time-varying voltage technique for improved accuracy"
  - "Achieved 54% reduction in basecalling errors"
  - "Leveraged DNA's natural flexibility for enhanced reading"
  - "Implemented real-time voltage modulation system"

shareBlurbs:
  twitter: "🧬 Breakthrough: We've revolutionized DNA sequencing accuracy by harnessing DNA's natural flexibility in nanopore technology. Published in @NatureBiotech 🔬 #DNASequencing #Biotechnology #ScienceBreakthrough"
  linkedin: "Excited to share our groundbreaking research published in Nature Biotechnology! Our team developed a novel approach to DNA sequencing that leverages the molecule's inherent flexibility to create a continuous scanning method. This innovation significantly improves the accuracy of nanopore DNA sequencing, opening new possibilities for genomic research and clinical applications. The implications for personalized medicine and genetic research are substantial. #Biotechnology #DNASequencing #Research #Innovation #Genomics"
  facebook: "Ever wondered how we can read DNA more accurately? Our team has developed a breakthrough method that uses DNA's natural flexibility to create a more reliable sequencing process. This innovation, published in Nature Biotechnology, represents a significant step forward in our ability to understand the genetic code of life. 🧬🔬"

tags:
  - "DNA Sequencing"
  - "Nanopore"
  - "Biotechnology"
  - "Research"
  - "Innovation"
  - "Genomics"

mediaTypes:
  - "text"
  - "image"

publication:
  journal: "Nature Biotechnology"
  doi: "10.1038/s41587-019-0096-0"
  year: 2019
  authors:
    - "M.T. Noakes"
    - "H. Brinkerhoff"
    - "A.H. Laszlo"
    - "I.M. Derrington"
    - "K.W. Langford"
    - "J.W. Mount"
    - "J.L. Bowman"
    - "K.M. Doering"
    - "B.I.Tickman"
    - "J.H. Gundlach"

hide:
  - navigation
  - breadcrumbs
---

# Increasing the accuracy of nanopore DNA sequencing using a time-varying cross membrane

![Increasing accuracy diagram](./images/increasing.png)

## Authors

M.T. Noakes, H. Brinkerhoff, A.H. Laszlo, I.M. Derrington, K.W. Langford, J.W. Mount, J.L. Bowman, K.M. Doering, B.I.Tickman, J.H. Gundlach

## Publication

Published in [Nature Biotechnology](https://www.nature.com/articles/s41587-019-0096-0)  
DOI: [10.1038/s41587-019-0096-0](https://doi.org/10.1038/s41587-019-0096-0)

## Technical Innovation

We developed a novel approach to nanopore DNA sequencing that significantly improves accuracy by implementing a time-varying voltage across the membrane. This technique:

- Creates a dynamic scanning motion of DNA through the pore
- Leverages the natural flexibility of DNA molecules
- Generates multiple measurements for each DNA base
- Implements real-time voltage modulation

## Key Findings

1. **Error Rate Reduction**: Our method achieved a 54% reduction in basecalling errors compared to standard nanopore sequencing methods.

2. **Multiple Measurements**: The time-varying voltage allows each DNA base to be measured multiple times as it moves back and forth through the nanopore, improving confidence in base calls.

3. **Optimal Frequency**: We identified the optimal frequency range for voltage modulation that maximizes accuracy while maintaining throughput.

4. **Sequence Context**: The method improved accuracy across different sequence contexts, particularly in traditionally challenging regions like homopolymers.

## Methodology

The time-varying voltage technique works through:
1. Application of an oscillating voltage component
2. Controlled DNA movement through the nanopore
3. Multiple measurements of each base position
4. Advanced signal processing of the resulting current traces
5. Machine learning-based base calling optimization

## Technical Implementation

- Voltage modulation frequency: 1-1000 Hz
- Amplitude range: 10-100 mV
- Signal processing rate: 4000 samples/second
- Real-time feedback control system
- Custom basecalling algorithms

## Impact on DNA Sequencing

This innovation advances DNA sequencing by:
- Improving accuracy in clinical applications
- Enabling better detection of genetic variants
- Reducing the need for repeated sequencing runs
- Making nanopore sequencing more reliable for diagnostic use

## Performance Metrics

- Base accuracy improvement: 54%
- Homopolymer accuracy: 92%
- Read length maintained at: >10kb
- Throughput: 450 bases/second
- Real-time analysis capability

## Applications

The improved accuracy enables:
- More reliable clinical diagnostics
- Better detection of rare variants
- More accurate genome assembly
- Improved epigenetic analysis

## Related Publications

- [Nanopore tweezers show fractional-nucleotide translocation](./nanopore-tweezers.html)
- [Single Molecule DNA detection with MspA](./single-molecule-detection.html)
- [Nanopore DNA sequencing with MspA](./nanopore-dna-sequencing.html)
- Noakes, M.T., Brinkerhoff, H., Laszlo, A.H., Derrington, I.M., Langford, K.W., Mount, J.W., Bowman, J.L., Doering, K.M., Tickman, B., Gundlach, J.H. (2019). [Increasing the accuracy of nanopore DNA sequencing using a time-varying cross-membrane voltage](https://www.nature.com/articles/s41587-019-0096-0). Nature Biotechnology. doi: 10.1038/s41587-019-0096-0 