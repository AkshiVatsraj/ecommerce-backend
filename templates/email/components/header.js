const emailHeader = () => {
    return `
        <div style="
            background-color: #1f2937;
            padding: 25px;
            text-align: center;
            color: white;
        ">
           <table
        role="presentation"
        cellpadding="0"
        cellspacing="0"
        border="0"
        align="center"
        style="margin: 0 auto;"
    >
        <tr>
            <td style="
                vertical-align: middle;
                padding-right: 12px;
            ">
                <img
                    src="cid:companyLogo"
                    alt="Urban Threads Logo"
                    width="55"
                    height="55"
                    style="
                        display: block;
                        border: 0;
                        width: 55px;
                        height: 55px;
                    "
                />
            </td>

            <td style="vertical-align: middle;">
                <h1 style="
                    margin: 0;
                    padding: 0;
                    font-size: 26px;
                    font-family: Arial, sans-serif;
                    font-weight: bold;
                    color: #ffffff;
                    letter-spacing: 2px;
                    white-space: nowrap;
                ">
                    URBAN THREADS
                </h1>
            </td>
        </tr>
    </table>
            
        </div>
    `;
};
{/* <p>Thank you for shopping with us!</p> */ }
module.exports = emailHeader;