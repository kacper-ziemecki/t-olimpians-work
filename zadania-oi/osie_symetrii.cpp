// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wielokat zapisujemy jako cykliczny ciag 2n elementow: na przemian bok (kwadrat dlugosci) i kat
//    (iloczyn skalarny sasiednich bokow oraz znak iloczynu wektorowego).
// 2. Os symetrii przechodzi przez wierzcholek lub srodek boku, czyli przez element p, a po drugiej
//    stronie przez element p+n. Ciag czytany od p w obie strony musi byc taki sam.
// 3. Wystarczy policzyc palindromy o promieniu n ze srodkiem p dla n kolejnych p:
//    algorytm Manachera na ciagu powtorzonym 2 razy.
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
    int T;
    cin >> T;
    while(T--){
        int n;
        cin >> n;
        vector<long long> x(n),y(n),s(4*n);
        for(int i=0;i<n;i++) cin >> x[i] >> y[i];
        for(int i=0;i<n;i++){
            int j=(i+1)%n, k=(i+2)%n;
            long long ax=x[j]-x[i], ay=y[j]-y[i], bx=x[k]-x[j], by=y[k]-y[j];
            s[2*i]=ax*ax+ay*ay;                            // bok
            s[2*i+1]=2*(ax*bx+ay*by)+(ax*by-ay*bx>0);      // kat
        }
        for(int i=0;i<2*n;i++) s[i+2*n]=s[i];
        // Manacher: r[i] = najwieksze r, ze s[i-r..i+r] jest palindromem
        vector<int> r(4*n);
        int res=0;
        for(int i=0,c=0;i<4*n;i++){
            int k= i<=c+r[c] ? min(r[2*c-i],c+r[c]-i) : 0;
            while(i-k-1>=0 && i+k+1<4*n && s[i-k-1]==s[i+k+1]) k++;
            r[i]=k;
            if(i+k>c+r[c]) c=i;
            if(i>=n && i<2*n && k>=n) res++;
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
