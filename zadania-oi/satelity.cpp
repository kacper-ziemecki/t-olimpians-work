// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pozycja "wzorcowa" dla satelity i pierwszej firmy: i ma A, reszta jego firmy C, w drugiej firmie sasiedzi i maja A, a pozostali B. Taka pozycja laczy miedzy firmami tylko i z jego sasiadami.
// 2. Pozycja, na ktorej cala firma ma A, a druga firma tylko B lub C, nie laczy firm, gwarantuje polaczenia w pierwszej firmie i daje drugiej firmie jeden wolny bit do rozroznienia kodow.
// 3. Blizniaki (te same polaczenia z druga firma) moga dzielic jedna pozycje wzorcowa. Niech g to liczba klas blizniakow, a t najwieksza klasa; wtedy n-g >= t-1, wiec zostaje miejsce na bity.
// 4. Gdy jedna firma nie ma blizniakow: n pozycji wzorcowych drugiej firmy i jedna wspolna, razem n+1.
// 5. Gdy obie maja blizniakow: g pozycji wzorcowych oraz bity dla obu firm. Za duzo wychodzi tylko, gdy obie firmy maja po jednej klasie rozmiaru 3 lub 5.
// 6. Wtedy klasa pierwszej firmy dostaje kilka pozycji wzorcowych, a jej czlonkowie maja litere A na roznych niepustych podzbiorach tych pozycji. To oszczedza jedna pozycje.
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

// najmniej bitow (co najmniej 1) na t roznych kodow
int bits(int t){
    int l = 1;
    while((1 << l) < t) l++;
    return l;
}

// podzial satelitow jednej firmy na klasy blizniakow
struct Firm{
    vector<int> cls, idx, cnt, rep; // klasa, numer w klasie, rozmiary klas, reprezentanci
    int mx = 0;                     // najwieksza klasa
    Firm(const vector<string>& e){
        map<string,int> id;
        for(int i = 0; i < (int)e.size(); i++){
            auto it = id.find(e[i]);
            int c;
            if(it == id.end()){
                c = id[e[i]] = (int)cnt.size();
                cnt.pb(0);
                rep.pb(i);
            }
            else c = it->second;
            cls.pb(c);
            idx.pb(cnt[c]++);
            mx = max(mx, cnt[c]);
        }
    }
};

void solve(){
    int n = rd(), p = rd();
    rd(); // M: zawsze wystarcza n+1
    vector<string> e(n, string(n, '0')), t = e;
    while(p--){
        int a = rd() - 1, b = rd() - 1 - n;
        e[a][b] = t[b][a] = '1';
    }
    Firm f(e), g(t);
    // pierwsza firma ma byc ta, dla ktorej robimy pozycje wzorcowe
    bool sw = false;
    if((f.mx == 1 && g.mx > 1) || (f.mx > 1 && g.mx > 1 && g.cnt.size() < f.cnt.size())){
        swap(e, t);
        swap(f, g);
        sw = true;
    }
    vector<string> A(n), B(n);
    auto column = [&](auto fa, auto fb){
        for(int i = 0; i < n; i++){
            A[i] += fa(i);
            B[i] += fb(i);
        }
    };
    int lf = bits(f.mx), lg = bits(g.mx), k = (int)f.cnt.size();
    if(g.mx == 1){
        for(int v = 0; v < n; v++){
            column([&](int i){ return i == v ? 'A' : 'C'; }, [&](int j){ return e[v][j] == '1' ? 'A' : 'B'; });
        }
        column([&](int){ return 'A'; }, [&](int){ return 'B'; });
    }
    else{
        bool easy = k + lf + lg <= n + 1;
        for(int c = 0; c < k; c++){
            int v = f.rep[c], l = 1;
            // przypadek ciasny: klasa dostaje tyle pozycji, by miec dosc niepustych podzbiorow
            if(!easy) while((1 << l) <= f.cnt[c]) l++;
            for(int b = 0; b < l; b++){
                column([&](int i){ return f.cls[i] == c && (easy || ((f.idx[i] + 1) >> b & 1)) ? 'A' : 'C'; },
                       [&](int j){ return e[v][j] == '1' ? 'A' : 'B'; });
            }
        }
        if(easy){
            for(int b = 0; b < lf; b++){
                column([&](int i){ return f.idx[i] >> b & 1 ? 'C' : 'A'; }, [&](int){ return 'B'; });
            }
        }
        for(int b = 0; b < lg; b++){
            column([&](int){ return 'A'; }, [&](int j){ return g.idx[j] >> b & 1 ? 'C' : 'B'; });
        }
    }
    if(sw) swap(A, B);
    cout << A[0].size() << endl;
    for(auto& x : A) cout << x << endl;
    for(auto& x : B) cout << x << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
