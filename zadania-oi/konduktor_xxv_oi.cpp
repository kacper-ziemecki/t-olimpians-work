// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Trasa to przedzial odcinkow miedzy stacjami [a, b-1]. Trasy zawierajace inna trase mozna
//    pominac, a pozostale ustawiaja sie rosnaco po obu koncach.
// 2. Zachlan (kontrola na koncu pierwszej niesprawdzonej trasy) daje minimum K i K rozlacznych
//    tras I_1..I_K, wiec i-ta kontrola musi wypasc w I_i.
// 3. Niech f_i(x) to liczba ustawien pierwszych i kontroli z i-ta w x, gdy wszystkie trasy
//    skonczone przed x sa sprawdzone. Wtedy f_i(x) = suma f_{i-1}(y) po y >= L(x), gdzie L(x) to
//    najwiekszy lewy koniec trasy konczacej sie przed x.
// 4. L(x) zmienia sie tylko tuz za koncami tras, wiec f_i jest przedzialami stala. Lacznie jest
//    O(n) kawalkow, a sumy liczymy przesuwajac wskaznik po kawalkach f_{i-1}.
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

typedef long long ll;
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

const ll MOD=1000000007;
struct Piece{ int a,b; ll v; }; // f=v na [a,b]

void solve(){
    for(int z=rd();z;z--){
        rd(); // liczba stacji nie jest potrzebna
        int n=rd();
        vector<pii> e(n),q;
        for(auto &x:e) x.first=rd(), x.second=1-rd(); // drugi koniec ze znakiem minus
        // zostawiamy tylko trasy niezawierajace innych
        sort(e.begin(),e.end());
        for(int i=n-1;i>=0;i--)
            if(q.empty() || -e[i].second<q.back().second){
                // przy tym samym a ostatnia w kolejnosci jest najkrotsza
                q.pb({e[i].first,-e[i].second});
            }
        reverse(q.begin(),q.end());
        int m=q.size(),k=0,j=0;
        vector<Piece> f;
        vector<ll> suf;
        size_t t=0;
        // suma f po y>=l (kolejne zapytania maja rosnace l)
        auto sum=[&](int l)->ll{
            while(t<f.size() && f[t].b<l) t++;
            if(t==f.size()) return 0;
            return (suf[t+1]+f[t].v*(f[t].b-max(f[t].a,l)+1))%MOD;
        };
        for(int s=0;s<m;){
            int l=q[s].first,r=q[s].second;
            vector<Piece> g;
            if(!k) g.pb({l,r,1});
            else{
                while(j+1<s && q[j+1].second<l) j++;
                for(int x=l;x<=r;j++){
                    int y=q[j+1].second; // do tego miejsca L(x)=q[j].first
                    g.pb({x,y,sum(q[j].first)});
                    x=y+1;
                }
            }
            f=g;
            t=0;
            suf.assign(f.size()+1,0);
            for(int i=f.size()-1;i>=0;i--) suf[i]=(suf[i+1]+f[i].v*(f[i].b-f[i].a+1))%MOD;
            k++;
            j=s;
            while(s<m && q[s].first<=r) s++;
        }
        cout<<k<<' '<<sum(q[m-1].first)<<endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
