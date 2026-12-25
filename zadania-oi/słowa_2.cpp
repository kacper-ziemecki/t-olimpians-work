// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. F_k = h^k(0). Podslowo "cofamy" o h: 10->1, 1->0, wiec wszystkie k_i maleja o 1 na kazdym poziomie.
// 2. Gdy srodkowy element spadnie do F_0="0", musi przed nim stac 1. Mozliwe sa tylko
//    F_1 F_0 = F_2 oraz F_3 F_0 = F_2 F_2, w kazdym innym przypadku odpowiedz to NIE.
// 3. Pierwsze slowo F_0 zawsze ma z lewej 1, wiec mozna je zamienic na F_2.
// 4. Koniec slowa jest niejednoznaczny (1 moze byc calym h(0) albo poczatkiem h(1)),
//    dlatego koncowke trzymamy jako maly zbior slow (kontekst) i cofamy go krok po kroku.
//    Jest tylko kilka roznych zbiorow, wiec wyniki krokow zapamietujemy.
// 5. Elementy obslugujemy w kolejnosci wartosci (posortowane + kolejka zmienionych), a dlugie przeskoki
//    miedzy poziomami skracamy, bo konteksty sie zapetlaja. Razem O(n log n).
// 6. Na koncu zostaje sam kontekst na poziomie L: wynik to L + najmniejsze m, dla ktorego F_m go zawiera.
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
inline int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && c!='-' && (c<'0' || c>'9')) c=g();
    if(c=='-') neg=true, c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

string F[18];
// "kontekst" = zbior mozliwych slow stojacych zaraz za nieprzetworzonymi jeszcze elementami
typedef vector<string> Ctx;
map<Ctx,int> ids;
vector<Ctx> ctx;
vector<array<int,5>> memo;         // wyniki: [0],[1],[3] - wchloniecie F_j, [2] - bez slow na 0, [4] - cofniecie h

// zostawia tylko podslowa slow Fibonacciego i tylko minimalne (bez wlasnego prefiksu w zbiorze)
int getId(Ctx s){
    sort(s.begin(),s.end(),[](const string& a,const string& b){ return make_pair(a.size(),a)<make_pair(b.size(),b); });
    Ctx r;
    for(auto& a:s){
        bool ok=F[17].find(a)!=string::npos;
        for(auto& b:r) if(a.compare(0,b.size(),b)==0) ok=false;
        if(ok) r.pb(a);
    }
    auto it=ids.insert({r,(int)ctx.size()});
    if(it.second) ctx.pb(r), memo.pb({-1,-1,-1,-1,-1});
    return it.first->second;
}

int absorb(int id,int j){          // dokleja F_j z przodu
    if(memo[id][j]<0){
        Ctx r;
        for(auto& s:ctx[id]) r.pb(F[j]+s);
        int x=getId(r);
        memo[id][j]=x;
    }
    return memo[id][j];
}

int noZero(int id){                // usuwa slowa zaczynajace sie od 0
    if(memo[id][2]<0){
        Ctx r;
        for(auto& s:ctx[id]) if(s[0]=='1') r.pb(s);
        int x=getId(r);
        memo[id][2]=x;
    }
    return memo[id][2];
}

int back(int id){                  // cofa h: 10->1, 1->0, a koncowe 1 moze byc poczatkiem obu
    if(memo[id][4]<0){
        Ctx r;
        for(auto& s:ctx[id]){
            string t;
            int i=0,n=s.size();
            while(i<n-1){
                if(s[i+1]=='0') t+='1', i+=2;
                else t+='0', i++;
            }
            if(i==n) r.pb(t);
            else r.pb(t+'0'), r.pb(t+'1');
        }
        int x=getId(r);
        memo[id][4]=x;
    }
    return memo[id][4];
}

void init(){
    F[0]="0"; F[1]="1";
    for(int i=2;i<18;i++) F[i]=F[i-1]+F[i-2];
}

// najmniejsze m, dla ktorego sklejenie F_k1..F_kn jest podslowem F_m, albo -1
int calc(vector<int>& val){
    int n=val.size(),last=n-1,a=val[n-1];
    vector<int> prv(n),nxt(n);
    vector<char> dead(n);
    vector<ll> order;
    for(int i=0;i<n;i++) prv[i]=i-1, nxt[i]=i+1;
    for(int i=1;i<n-1;i++) order.pb((ll)val[i]<<20|i);
    sort(order.begin(),order.end());
    queue<pii> added;              // zmienione elementy, ich wartosci tez sa niemalejace
    size_t ptr=0;

    // ostatni element od razu zamieniamy na kontekst
    int L=max(0,a-2);
    int id=getId(a==0 ? Ctx{"0"} : a==1 ? Ctx{"1"} : a==2 ? Ctx{"10"} : Ctx{"10","11"});

    while(true){
        // srodkowe elementy o wartosci mniejszej niz L: na poziomie l=val[i] sa pojedynczym zerem
        while(true){
            int l=INT_MAX,i=-1;
            if(ptr<order.size()) l=order[ptr]>>20, i=order[ptr]&((1<<20)-1);
            bool fromQ=!added.empty() && added.front().first<l;
            if(fromQ) l=added.front().first, i=added.front().second;
            if(l>=L) break;
            if(fromQ) added.pop(); else ptr++;
            if(dead[i] || val[i]!=l || i==0 || i==last) continue;
            int p=prv[i];
            if(p==0 && val[0]<l) val[0]=l+((l-val[0])&1);      // poczatkowe 0 -> 10
            int j=val[p]-l;
            if(j!=1 && j!=3) return -1;
            val[p]=l+2;
            added.push({l+2,p});
            if(j==1){                                          // F_1 F_0 = F_2
                dead[i]=1;
                nxt[p]=nxt[i];
                prv[nxt[i]]=p;
            }else val[i]=l+2, added.push({l+2,i});             // F_3 F_0 = F_2 F_2
        }
        // ostatni zywy element wchodzi do kontekstu
        dead[last]=1;
        last=prv[last];
        if(last<0) break;
        if(last==0 && val[0]<L) val[0]=L+((L-val[0])&1);
        vector<pii> seen;
        while(true){
            int j=val[last]-L;
            bool small=j==0 || j==1 || j==3;
            if(!small) id=noZero(id);
            if(ctx[id].empty()) return -1;
            if(j==0 || (small && noZero(id)!=id)){
                id=absorb(id,j);
                break;
            }
            if(j>5){                                           // konteksty szybko sie zapetlaja
                for(auto& s:seen) if(s.first==id){
                    int P=L-s.second;
                    L+=(j-5)/P*P;
                    seen.clear();
                    break;
                }
                seen.pb({id,L});
                if(val[last]-L<=5) continue;
            }
            id=back(id);
            L++;
        }
        if(ctx[id].empty()) return -1;
    }
    for(int m=0;m<18;m++) for(auto& s:ctx[id]) if(F[m].find(s)!=string::npos) return m+L;
    return -1;
}

void solve(){
    init();
    vector<int> k(rd());
    for(int& x:k) x=rd();
    int r=calc(k);
    if(r<0) cout<<"NIE\n";
    else cout<<r<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
