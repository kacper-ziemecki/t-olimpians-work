// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Srednia po wszystkich kierunkach z dlugosci rzutu wektora jest proporcjonalna do jego dlugosci.
// 2. Dla m kierunkow rozlozonych rowno co pi/m suma dlugosci rzutow wektora jednostkowego lezy zawsze
//    miedzy ctg(pi/2m) a 1/sin(pi/2m). Dzielac przez srodek tego przedzialu mylimy sie wzglednie o ok. (pi/2m)^2 / 4.
// 3. Dla m = 36 blad to ok. 0.05%, czyli ponizej wymaganego 0.1%.
// 4. Dla jednego kierunku sumy |rzut_i - rzut_j| licza sie z posortowanych rzutow i sum prefiksowych.
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

void solve(){
    const int m=36;
    const double PI=acos(-1.0);
    int n;
    cin >> n;
    vector<double> x(n),y(n),s(n);
    for(int i=0;i<n;i++) cin >> x[i] >> y[i];
    vector<pair<double,int>> r(n);
    for(int j=0;j<m;j++){
        double c=cos(PI*j/m),d=sin(PI*j/m),total=0,left=0;
        for(int i=0;i<n;i++) r[i]={x[i]*c+y[i]*d,i}, total+=r[i].first;
        sort(r.begin(),r.end());
        for(int i=0;i<n;i++){
            double v=r[i].first;
            // i mniejszych rzutow o sumie left, n-i pozostalych o sumie total-left
            s[r[i].second]+=v*i-left+(total-left)-v*(n-i);
            left+=v;
        }
    }
    double a=PI/(2*m),scale=(cos(a)/sin(a)+1/sin(a))/2;
    cout << fixed << setprecision(6);
    for(double v:s) cout << v/scale << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
