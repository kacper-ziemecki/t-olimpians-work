// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Suma oplat s zmienia sie w 2s (lewo) albo 2s+1 (prawo), wiec koszt dojscia do komnaty to
//    liczba, ktorej zapisem binarnym jest sciezka od wejscia.
// 2. Wystarczy posortowac komnaty po koszcie. Jesli przegladamy grupy o rownym koszcie rosnaco
//    i dopisujemy na koniec kolejki grupe lewych dzieci (2s), a po niej prawych (2s+1),
//    to kolejka jest posortowana.
// 3. Wyjatek: lewe dziecko przy koszcie 0 nadal kosztuje 0, wiec cala lewa sciezka od korzenia
//    tworzy pierwsza grupe.
// 4. Odpowiedz to TAK, gdy numer grupy x jest nie mniejszy niz numer grupy y.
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
    int n=rd();
    vector<int> l(n+1),r(n+1),rk(n+1),q,en;
    for(int i=1;i<=n;i++) l[i]=rd(), r[i]=rd();
    for(int v=1;v;v=l[v]) q.pb(v);
    en.pb(q.size()); // en[g] = koniec grupy g w kolejce
    auto close=[&](){ if((int)q.size()>en.back()) en.pb(q.size()); };
    auto push=[&](int v){ if(v) rk[v]=en.size(), q.pb(v); };
    for(int g=0,s=0;g<(int)en.size();g++){
        int t=en[g];
        if(g) for(int i=s;i<t;i++) push(l[q[i]]);
        close();
        for(int i=s;i<t;i++) push(r[q[i]]);
        close();
        s=t;
    }
    int z=rd();
    string out;
    while(z--){
        int x=rd(),y=rd();
        out+=rk[x]>=rk[y] ? "TAK\n" : "NIE\n";
    }
    cout<<out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
