
const monthMapping = {
        1 : "January",
        2 : "February",
        3 : "March",
        4 : "April",
        5 : "May",
        6 : "June",
        7 : "July",
        8 : "August",
        9 : "September",
        10 : "October",
        11 : "November",
        12 : "December"
    }

const fetchData = async () => {

    const url = "https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/global-temperature.json"

    try {

        const response = await fetch(url);

        if (!response.ok){
            console.log(`Error found ${error}`);
            return
        }

        const rawData = await response.json();

        console.log(rawData);

        const baseTemperature = rawData.baseTemperature;

        console.log(baseTemperature);

        const monthlyVariance = rawData.monthlyVariance;

        console.log(monthlyVariance);

        const formattedData = monthlyVariance.map((item)=>{

            return {
                year: item.year,
                month: item.month-1,
                monthName: monthMapping[item.month],
                temperature: Number(parseFloat(baseTemperature+item.variance).toFixed(2))
            }
        })

        console.log(formattedData,baseTemperature);

        drawChart(formattedData,baseTemperature);

        return

    }

    catch(error) {
        console.log(`Error found ${error}`);
        return
    }

};


const drawChart = (data,base) => {

    const totalHeight = 1200;
    const totalWidth = 2400;
    const titleMargin = 100;

    let svg = d3.select("#container")
                .append("svg")
                .attr("height",totalHeight)
                .attr("width",totalWidth)
                .attr("id","svg");


    let titleContainer = svg.append("g")
                            .attr("id","title-container")
                            .attr("transform",`translate(${totalWidth/2},${titleMargin})`);

    let title = titleContainer.append("g")
                   .attr("id","title")
                   .append("text")
                   .attr("text-anchor","middle")
                   .text("Monthly Global Land-Surface Temperature");

    let description = titleContainer.append("g")
                        .attr("id","description")
                        .attr("transform",`translate(0,50)`)
                        .append("text")
                        .attr("text-anchor","middle")
                        .text("1753 - 2015: base temperature 8.66℃");

    
    const chartHeight = 600;
    const chartWidth = 1800;
    const chartMargins = {
        "top":100,
        "left":50
    };

    const years = [...new Set(data.map(d => d.year))];
    const months = [...new Set(data.map(d => d.monthName))];

    let chartContainer = svg.append("g")
                            .attr("id","title-container")
                            .attr("transform",`translate(${chartMargins["left"]+titleMargin},${chartMargins["top"]+titleMargin})`);

    const xScale = d3.scaleBand()
                   .domain(years)
                   .range([0,chartWidth]);

    const yScale = d3.scaleBand()
                   .domain(months)
                   .range([0,chartHeight]);

    const xAxis = d3.axisBottom(xScale)
                    .tickValues(years.filter(year => year % 5 === 0));

    const yAxis = d3.axisLeft(yScale);

    const numCategories = 10
    const colourScheme = [...d3.schemeRdBu[numCategories]].reverse();
    const tempMin = d3.min(data,d=>d.temperature);
    const tempMax = d3.max(data,d=>d.temperature);
    const thresholds = d3.range(tempMin,tempMax,(tempMax-tempMin)/numCategories)
    const colourScale = d3.scaleThreshold()
                          .domain(thresholds)
                          .range(colourScheme);

    let drawXAxis = chartContainer.append("g")
                                    .attr("id","x-axis")
                                    .attr("transform",`translate(0,${chartHeight})`)
                                    .call(xAxis);

    let drawYAxis = chartContainer.append("g")
                                    .attr("id","y-axis")
                                    .attr("transform",`translate(0,0)`)
                                    .call(yAxis);

    let heatmap = chartContainer.append("g")
                                .attr("id","heat-map")
                                .selectAll(".cell")
                                .data(data)
                                .enter()
                                .append("rect")
                                .attr("class","cell")
                                .attr("data-month",d=>d.month)
                                .attr("data-year",d=>d.year)
                                .attr("data-temp",d=>d.temperature)
                                .attr("x",d=>xScale(d.year))
                                .attr("y",d=>yScale(d.monthName))
                                .attr("height",yScale.bandwidth())
                                .attr("width",xScale.bandwidth())
                                .attr("fill",d=>colourScale(d.temperature));


    const legendHeight = 50;
    const legendWidth = 500;
    const legendMargin = {
        "top" : 100,
        "left" : 200,
    };

    const cellWidth = legendWidth/numCategories;

    let legend = svg.append("g")
                    .attr("id","legend")
                    .attr("transform",`translate(${titleMargin+legendMargin["top"]},${titleMargin+chartHeight+legendMargin["left"]})`);

    legend.selectAll(".legend-cell")
          .data(colourScheme)
          .enter()
          .append("rect")
          .attr("class","legend-cell")
          .attr("x",(d,i)=>i*cellWidth)
          .attr("width",cellWidth)
          .attr("height",legendHeight)
          .attr("fill",d=>d)
          .attr("stroke","black");

    legend.selectAll(".legend-text")
          .data(thresholds)
          .enter()
          .append("text")
          .attr("class","legend-text")
          .attr("x",(d,i)=>i*cellWidth+cellWidth/2)
          .attr("y",legendHeight+15)
          .attr("text-anchor","middle")
          .text(d=>d.toFixed(2));

    const tooltipWidth = 300;
    const tooltipHeight = 30;
    const tooltipMargin = {
        "top" : -30,
        "left" : 30,
    }

    let tooltip = svg.append("g")
                     .attr("id","tooltip");

    tooltip.append("rect")
           .attr("id","tooltip-bg")
           .attr("width",tooltipWidth)
           .attr("height",tooltipHeight)
           .attr("rx",6)
           .attr("ry",6)
           .attr("fill","#303030");

    tooltip.append("text")
           .attr("id","tooltip-text")
           .attr("x",tooltipWidth/2)
           .attr("y",tooltipHeight/2)
           .attr("text-anchor","middle")
           .attr("dominant-baseline", "middle")
           .attr("fill","#dddddd");

    

    heatmap.on("mouseover",(event,d)=>{
        tooltip.style("opacity",1)
               .attr("transform",`translate(${xScale(d.year) + chartMargins.left + titleMargin + tooltipMargin.left}, 
                    ${yScale(d.monthName) + chartMargins.top + titleMargin + tooltipMargin.top})`)
               .attr("data-year", d.year)
               .attr("data-month",d.month)
               .attr("data-temp",d.temperature);


        const diff = (base-d.temperature).toFixed(2);

        const diffString = diff>0?`+${diff}`:`-${diff}`;

        d3.select("#tooltip-text")
          .text(`${d.year} ${d.monthName}  Temperature : ${d.temperature} (${diffString})`);
    })

    heatmap.on("mouseout",(event,d)=>{
        tooltip.style("opacity",0);
    })



};



fetchData();
