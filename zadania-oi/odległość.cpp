// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech o(x) to liczba czynnikow pierwszych x (z powtorzeniami). Wtedy d(a,b)=o(a)+o(b)-2*o(nwd(a,b)).
// 2. Zamiast nwd mozna wziac dowolny wspolny dzielnik g: wynik bedzie co najwyzej wiekszy, wiec minimum sie zgadza.
// 3. Dla kazdego g wsrod jego wielokrotnosci szukamy dwoch najlepszych par (o(a_j), j) - dwoch, bo j musi byc rozne od i.
// 4. Gdy wartosc sie powtarza, dla powtorzen odpowiedzia jest pierwszy indeks tej wartosci (odleglosc 0),
//    wiec wystarcza policzyc wynik dla pierwszego wystapienia.
// 5. Suma M/g po wszystkich g to okolo M ln M krokow.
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

const int M=1000001;
int o[M],one[M],two[M];

void solve(){
    int n=rd();
    vector<int> a(n+1);
    // one, two - dwa pierwsze indeksy danej wartosci
    for(int i=1;i<=n;i++){
        a[i]=rd();
        if(!one[a[i]]) one[a[i]]=i;
        else if(!two[a[i]]) two[a[i]]=i;
    }
    for(int p=2;p<M;p++) if(!o[p])
        for(ll q=p;q<M;q*=p) for(int x=q;x<M;x+=q) o[x]++;
    vector<pii> best(n+1,{INT_MAX,0});
    for(int g=1;g<M;g++){
        pii x(INT_MAX,0),y=x;
        for(int v=g;v<M;v+=g) if(one[v]) for(int i:{one[v],two[v]}) if(i){
            pii c(o[v],i);
            if(c<x) y=x, x=c;
            else y=min(y,c);
        }
        if(!y.second) continue;
        for(int v=g;v<M;v+=g) if(int i=one[v]){
            pii c=x.second==i ? y : x;
            c.first+=o[v]-2*o[g];
            best[i]=min(best[i],c);
        }
    }
    for(int i=1;i<=n;i++) cout<<(one[a[i]]==i ? best[i].second : one[a[i]])<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
