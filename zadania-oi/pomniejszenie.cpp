// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. C < B oznacza: C ma z B wspolny prefiks dlugosci i, a na pozycji i cyfre mniejsza niz B[i].
// 2. Im dluzszy wspolny prefiks, tym wieksze C, wiec bierzemy najwieksze mozliwe i, a potem najwieksza mozliwa cyfre na pozycji i.
// 3. Prefiks i pozycja i zuzywaja d zmian; pozostale k-d zmian musi sie zmiescic na pozycjach za i: 0 <= k-d <= n-i-1.
// 4. Reszte wypelniamy zachlannie od lewej: cyfre rozna od 9 zmieniamy na 9, poki mamy zmiany.
// 5. Dziewiatke zostawiamy, chyba ze wszystkie dalsze pozycje musza byc zmienione - wtedy robimy z niej 8.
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
    int t;
    cin >> t;
    while(t--){
        string a,b;
        int k;
        cin >> a >> b >> k;
        int n=a.size();
        // d = liczba roznic miedzy a i b na prefiksie dlugosci i
        int d=0;
        for(int i=0;i<n;i++) d+=a[i]!=b[i];
        bool ok=false;
        for(int i=n-1;i>=0 && !ok;i--){
            d-=a[i]!=b[i];
            for(char c=b[i]-1;c>='0';c--){
                int r=k-d-(c!=a[i]);         // zmiany, ktore zostaja na koncowke
                if(r<0 || r>n-i-1) continue;
                string s=b.substr(0,i)+c+a.substr(i+1);
                for(int j=i+1;j<n;j++){
                    if(r==0) break;
                    if(a[j]!='9') s[j]='9', r--;
                    else if(r==n-j) s[j]='8', r--;
                }
                cout << s << '\n';
                ok=true;
                break;
            }
        }
        if(!ok) cout << "-1\n";
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
