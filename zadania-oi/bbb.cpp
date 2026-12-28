// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przenoszenie tylko obraca ciag, wiec sprawdzamy kazda liczbe przeniesien k (koszt y*k).
// 2. Saldo koncowe wymusza |D| zmian, gdzie D=(q-p-suma)/2. Gdy D>0, zmieniamy D pierwszych minusow na
//    plusy (podnosi to wszystkie dalsze salda o 2D). Gdy D<0, zmieniamy ostatnie plusy na minusy, co nie
//    szkodzi, bo potem saldo tylko spada do q>=0.
// 3. Jesli najmniejsze saldo nadal jest ujemne, potrzebne sa pary zmian: minus na plus na poczatku i
//    plus na minus na koncu. Kazda para podnosi minimum o 2.
// 4. Minimum sum prefiksowych obroconego ciagu zaczynajacego sie w s to minimum z czesci po s i przed s:
//    wystarcza minima prefiksowe i sufiksowe.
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
    long long n,p,q,x,y;
    string t;
    cin >> n >> p >> q >> x >> y >> t;
    vector<int> P(n+1),suf(n+2,INT_MAX/2),pre(n+1,INT_MAX/2);
    for(int i=1;i<=n;i++) P[i]=P[i-1]+(t[i-1]=='+' ? 1 : -1), pre[i]=min(pre[i-1],P[i]);
    for(int i=n;i>=1;i--) suf[i]=min(suf[i+1],P[i]);
    long long D=(q-p-P[n])/2, best=LLONG_MAX;
    for(int k=0;k<n;k++){
        int s= k ? n-k : 0;                // poczatek obroconego ciagu
        long long low=min(suf[s+1]-P[s],P[n]-P[s]+pre[s]);
        low+=p+2*max(D,0LL);
        long long pairs= low<0 ? (1-low)/2 : 0;
        best=min(best,y*k+x*(llabs(D)+2*pairs));
    }
    cout << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
