// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. NWD(x,y)=d dla x<=a, y<=b to to samo co NWD=1 dla x<=a/d, y<=b/d.
// 2. Funkcja Mobiusa: liczba takich par = suma po i z mi(i)*floor(A/i)*floor(B/i).
// 3. floor(A/i) i floor(B/i) przyjmuja po okolo 2*sqrt roznych wartosci, wiec skaczemy przedzialami
//    stalych wartosci i korzystamy z sum prefiksowych mi. Zapytanie w O(sqrt).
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

const int MX=50000;
int mi[MX+5],sum[MX+5];

void solve(){
    // mi(i): suma mi po dzielnikach liczby > 1 jest rowna 0
    mi[1]=1;
    for(int i=1;i<=MX;i++){
        if(mi[i]) for(int j=2*i;j<=MX;j+=i) mi[j]-=mi[i];
        sum[i]=sum[i-1]+mi[i];
    }
    int q;
    cin >> q;
    while(q--){
        int a,b,d;
        cin >> a >> b >> d;
        a/=d; b/=d;
        long long res=0;
        for(int i=1,j;i<=min(a,b);i=j+1){
            j=min(a/(a/i),b/(b/i));        // ostatni indeks z tymi samymi ilorazami
            res+=(long long)(a/i)*(b/i)*(sum[j]-sum[i-1]);
        }
        cout << res << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
