// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Sortujemy patyczki po dlugosci. Dla najdluzszego boku z najlepiej wziac dwa najdluzsze wczesniejsze patyczki
//    o innych (i roznych miedzy soba) kolorach - trojkat istnieje, gdy ich suma przekracza z.
// 2. Wystarczy pamietac trzy kolory o najdluzszych dotychczasowych patyczkach: najwyzej jeden z nich to kolor z.
// 3. Nowy patyczek jest najdluzszy z dotychczasowych, wiec jego kolor przechodzi na poczatek listy.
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

typedef pair<int,int> pii;

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

void solve(){
    int k=rd();
    vector<pii> s;                        // (dlugosc, kolor)
    s.reserve(1000000);
    for(int c=1;c<=k;c++) for(int n=rd();n;n--) s.pb({rd(),c});
    sort(s.begin(),s.end());
    vector<pii> best;                     // najdluzsze patyczki trzech roznych kolorow
    for(auto& z:s){
        vector<pii> o;
        for(auto& b:best) if(b.second!=z.second) o.pb(b);
        if(o.size()>=2 && o[0].first+o[1].first>z.first){
            cout<<o[0].second<<' '<<o[0].first<<' '<<o[1].second<<' '<<o[1].first<<' '<<z.second<<' '<<z.first<<'\n';
            return;
        }
        o.insert(o.begin(),z);
        if(o.size()>3) o.pop_back();
        best=o;
    }
    cout<<"NIE\n";
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
