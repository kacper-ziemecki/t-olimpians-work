// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Gdy jeden robot dominuje drugiego (silniejszy i zwinniejszy), odpada tylko slabszy. Gdy sa nieporownywalne, odpadaja oba.
// 2. Roboty niezdominowane (maksymalne) tworza antylancuch, wiec kazde dwa z nich eliminuja sie nawzajem. Kazdy inny robot jest zdominowany przez jakis maksymalny.
// 3. Najpierw maksymalne roboty eliminuja wszystkie zdominowane, potem lacza sie w pary. Jesli maksymalnych jest parzyscie wiele, odpowiedz to TAK.
// 4. Robot maksymalny moze odpasc tylko w pojedynku z nieporownywalnym. Przy nieparzystej liczbie maksymalnych ktorys z nich musi wiec walczyc z robotem zdominowanym, nieporownywalnym z nim.
// 5. Dla zdominowanego robota j wystarczy sprawdzic skrajne roboty maksymalne: ten o najwiekszej sile (najmniejszej zwinnosci) i ten o najmniejszej sile.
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
    int n = rd();
    vector<int> s(n), z(n), by(n + 1);
    for(int i = 0; i < n; i++){ s[i] = rd(); z[i] = rd(); by[s[i]] = i; }
    // roboty maksymalne: od najsilniejszego, zwinnosc wieksza od wszystkich silniejszych
    vector<char> mx(n, 0);
    vector<int> M;
    int best = 0;
    for(int v = n; v >= 1; v--){
        int i = by[v];
        if(z[i] > best){ mx[i] = 1; best = z[i]; M.pb(i); }
    }
    bool ok = false;
    if(n >= 2){
        if(M.size() % 2 == 0) ok = true;
        else{
            int hi = M[0], lo = M.back(); // najsilniejszy i najslabszy z maksymalnych
            for(int j = 0; j < n && !ok; j++){
                if(mx[j]) continue;
                if((s[hi] > s[j] && z[hi] < z[j]) || (s[lo] < s[j] && z[lo] > z[j])) ok = true;
            }
        }
    }
    cout << (ok ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
